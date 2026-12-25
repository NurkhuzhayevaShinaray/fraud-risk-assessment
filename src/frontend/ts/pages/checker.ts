import type { Draft, Locale, Translator, AssessmentResult } from '../types.js';
import { checkerMarkup } from '../components/checker-view.js';
import { renderPreview, previewLabels } from '../components/result-preview.js';
import { submitAssessment } from '../services/assessment.js';
import { countCharacters, validateText, validateAudio, readAudioDuration } from '../utils/validation.js';
import { apiErrorInfo, isAbortError } from '../services/api.js';
import { errorMessage } from '../utils/errors.js';
import { MAX_TEXT_CHARS } from '../config.js';
export function mountChecker(root: HTMLElement, { t, locale, draft, onResult, onInvalidate = () => { }, initialResult = null, notice = '' }: {
    t: Translator;
    locale: Locale;
    draft: Draft;
    onResult: (data: AssessmentResult) => void;
    onInvalidate?: () => void;
    initialResult?: AssessmentResult | null;
    notice?: string;
}) {
    root.innerHTML = checkerMarkup(t);
    const fields = {
        'assessment-form': HTMLFormElement, 'message-text': HTMLTextAreaElement,
        'audio-file': HTMLInputElement, 'assessment-language': HTMLSelectElement,
        'analyze-button': HTMLButtonElement, 'choose-file': HTMLButtonElement,
        'remove-file': HTMLButtonElement, 'clear-text': HTMLButtonElement,
        'sample-text': HTMLButtonElement, 'assessment-status': HTMLElement,
        'assessment-error': HTMLElement, 'result-preview': HTMLElement,
        'text-count': HTMLElement, 'file-info': HTMLElement,
        'text-input-panel': HTMLElement, 'audio-input-panel': HTMLElement,
        'language-label': HTMLElement, 'mixed-hint': HTMLElement
    } as const;
    const $ = <K extends keyof typeof fields>(id: K): InstanceType<(typeof fields)[K]> => {
        const element = root.querySelector('#' + id);
        if (!(element instanceof fields[id]))
            throw new Error(`Missing or invalid element: ${id}`);
        return element as InstanceType<(typeof fields)[K]>;
    };
    const form = $('assessment-form'), text = $('message-text'), file = $('audio-file');
    const language = $('assessment-language'), submit = $('analyze-button');
    const choose = $('choose-file'), remove = $('remove-file'), status = $('assessment-status'), error = $('assessment-error');
    const modes = [...root.querySelectorAll<HTMLButtonElement>('[data-mode]')];
    let controller: AbortController | null = null, disposed = false;
    text.value = draft.text;
    status.textContent = notice;
    const preview = $('result-preview'), sample = $('sample-text');
    const labels = previewLabels(locale);
    sample.textContent = labels.example;
    renderPreview(preview, initialResult, t, locale);
    function clearError() {
        onInvalidate();
        if (preview.dataset.hasResult === 'true')
            renderPreview(preview, null, t, locale);
        error.hidden = true;
        error.textContent = '';
        [text, choose, language].forEach(el => el.removeAttribute('aria-invalid'));
    }
    function showError(code: string, field?: HTMLElement | null, httpStatus?: number) {
        error.textContent = errorMessage(t, code, httpStatus);
        error.hidden = false;
        if (field) {
            field.setAttribute('aria-invalid', 'true');
            field.focus();
        }
    }
    function updateCount() { $('text-count').textContent = `${countCharacters(draft.text)} / ${MAX_TEXT_CHARS} ${t('checker.characters')}`; }
    function updateFile() {
        $('file-info').textContent = draft.file ? `${draft.file.name} · ${(draft.file.size / 1048576).toFixed(2)} ${t('checker.sizeUnit')}` : t('checker.noFile');
        remove.hidden = !draft.file;
    }
    function updateMode() {
        const isText = draft.mode === 'text';
        sample.hidden = !isText;
        modes.forEach(el => el.setAttribute('aria-pressed', String(el.dataset.mode === draft.mode)));
        $('text-input-panel').hidden = !isText;
        $('audio-input-panel').hidden = isText;
        $('language-label').textContent = t(isText ? 'checker.textLanguage' : 'checker.audioLanguage');
        language.replaceChildren(...(isText ? ['kk', 'ru', 'mixed'] : ['kk', 'ru']).map(value => new Option(t('checker.' + value), value)));
        language.value = isText ? draft.textLanguage : draft.audioLanguage;
        $('mixed-hint').hidden = !isText || language.value !== 'mixed';
    }
    function setBusy(busy: boolean) {
        [text, file, choose, remove, language, $('clear-text'), sample, submit, ...modes].forEach(el => { el.disabled = busy; });
        submit.textContent = busy ? t('checker.busy') : t('checker.submit') + ' ↗';
        form.setAttribute('aria-busy', String(busy));
        status.textContent = busy ? t('checker.busy') : '';
    }
    modes.forEach(button => button.addEventListener('click', () => { const mode = button.dataset.mode; if (mode !== 'text' && mode !== 'audio')
        return; draft.mode = mode; updateMode(); clearError(); }));
    language.addEventListener('change', () => { const value = language.value; if (value === 'ru' || value === 'kk') {
        if (draft.mode === 'text')
            draft.textLanguage = value;
        else
            draft.audioLanguage = value;
    }
    else if (value === 'mixed' && draft.mode === 'text')
        draft.textLanguage = value; $('mixed-hint').hidden = language.value !== 'mixed'; clearError(); });
    text.addEventListener('input', () => { draft.text = text.value; clearError(); updateCount(); });
    $('clear-text').addEventListener('click', () => { draft.text = text.value = ''; clearError(); updateCount(); text.focus(); });
    sample.addEventListener('click', () => { draft.text = text.value = labels.sample; draft.textLanguage = locale; updateMode(); clearError(); updateCount(); });
    choose.addEventListener('click', () => file.click());
    remove.addEventListener('click', () => { draft.file = null; file.value = ''; updateFile(); clearError(); choose.focus(); });
    file.addEventListener('change', () => {
        const selected = file.files?.[0];
        if (!selected)
            return;
        draft.file = selected;
        updateFile();
        clearError();
        const code = validateAudio(draft.file);
        if (code)
            showError(code, choose);
    });
    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (controller)
            return;
        clearError();
        const isText = draft.mode === 'text';
        const audio = draft.file;
        const field = isText ? text : choose;
        const code = isText ? validateText(draft.text) : validateAudio(audio);
        if (code)
            return showError(code, field);
        controller = new AbortController();
        setBusy(true);
        try {
            if (!isText) {
                if (!audio)
                    return showError('NO_FILE', choose);
                const duration = await readAudioDuration(audio, controller.signal);
                if (disposed)
                    return;
                const durationError = validateAudio(audio, duration);
                if (durationError) {
                    setBusy(false);
                    return showError(durationError, choose);
                }
                if (duration === null)
                    status.textContent = t('checker.durationUnknown');
            }
            const data = isText
                ? await submitAssessment({ mode: 'text', text: draft.text, language: draft.textLanguage, locale, signal: controller.signal })
                : audio ? await submitAssessment({ mode: 'audio', file: audio, language: draft.audioLanguage, locale, signal: controller.signal }) : null;
            if (!data)
                return showError('NO_FILE', choose);
            if (!disposed) {
                onResult(data);
                renderPreview(preview, data, t, locale);
                if (window.matchMedia('(max-width: 800px)').matches)
                    preview.scrollIntoView({ block: 'start', behavior: 'auto' });
            }
        }
        catch (err) {
            if (!disposed && !isAbortError(err)) {
                const { code, status } = apiErrorInfo(err);
                showError(code, null, status);
            }
        }
        finally {
            controller = null;
            if (!disposed)
                setBusy(false);
        }
    });
    updateMode();
    updateCount();
    updateFile();
    return () => { disposed = true; controller?.abort(); };
}
