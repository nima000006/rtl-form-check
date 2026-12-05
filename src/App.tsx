import { useState, type FormEvent } from 'react';
import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, MenuItem, TextField, ThemeProvider, createTheme } from '@mui/material';
import rtlPlugin from '@mui/stylis-plugin-rtl';
import { prefixer } from 'stylis';

const copy = {
  fa: {
    eyebrow: 'آزمایشگاه توسعهٔ فرانت‌اند',
    title: 'درخواست پذیرش',
    description: 'یک فرم تمرینی برای بررسی راست‌به‌چپ و دسترس‌پذیری، بدون ارسال اطلاعات.',
    fictional: 'دادهٔ ساختگی',
    name: 'نام متقاضی',
    hint: 'برای نمونه: سارا مرادی',
    program: 'رشتهٔ مورد علاقه',
    choices: ['مهندسی نرم‌افزار', 'طراحی تعامل'],
    review: 'بازبینی درخواست',
    reviewTitle: 'خلاصهٔ درخواست',
    reviewHint: 'این فقط پیش‌نمایش است. هیچ اطلاعاتی ذخیره یا ارسال نمی‌شود.',
    close: 'بازگشت به فرم',
    tracking: 'کد رهگیری نمونه:',
    required: 'نام متقاضی را وارد کنید.',
  },
  en: {
    eyebrow: 'FRONTEND TEST LAB',
    title: 'Apply for admission',
    description: 'A sandbox for bidirectional layout and keyboard accessibility. No data leaves this page.',
    fictional: 'Synthetic data',
    name: 'Applicant name',
    hint: 'For example: Sara Moradi',
    program: 'Program of interest',
    choices: ['Software Engineering', 'Interaction Design'],
    review: 'Review application',
    reviewTitle: 'Application summary',
    reviewHint: 'This is a preview only. Nothing is stored or submitted.',
    close: 'Back to form',
    tracking: 'Sample tracking ID:',
    required: 'Enter the applicant name.',
  },
} as const;

const rtlCache = createCache({ key: 'mui-rtl', stylisPlugins: [prefixer, rtlPlugin] });
const ltrCache = createCache({ key: 'mui-ltr' });
const theme = (direction: 'rtl' | 'ltr') => createTheme({
  direction,
  palette: { primary: { main: '#075e55' }, text: { primary: '#102533' } },
  typography: { fontFamily: 'Tahoma, Arial, sans-serif', button: { textTransform: 'none', fontWeight: 700 } },
  shape: { borderRadius: 12 },
});
const rtlTheme = theme('rtl');
const ltrTheme = theme('ltr');

export function App() {
  const [locale, setLocale] = useState<'fa' | 'en'>('fa');
  const [name, setName] = useState('');
  const [program, setProgram] = useState('0');
  const [attempted, setAttempted] = useState(false);
  const [open, setOpen] = useState(false);
  const rtl = locale === 'fa';
  const dir = rtl ? 'rtl' : 'ltr';
  const t = copy[locale];
  const programName = t.choices[program === '0' ? 0 : 1];

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    if (!name.trim()) {
      event.currentTarget.querySelector('input')?.focus();
      return;
    }
    setOpen(true);
  }

  return (
    <div className="shell">
      <header className="top">
        <p className="brand"><span aria-hidden="true" /> RTL Form Check</p>
        <div className="locales" role="group" aria-label="Interface language">
          <button type="button" lang="fa" aria-pressed={rtl} onClick={() => setLocale('fa')}>فارسی</button>
          <button type="button" lang="en" aria-pressed={!rtl} onClick={() => setLocale('en')}>English</button>
        </div>
      </header>
      <CacheProvider value={rtl ? rtlCache : ltrCache}>
        <ThemeProvider theme={rtl ? rtlTheme : ltrTheme}>
          <main lang={locale} dir={dir} className="paper">
            <p className="eyebrow">{t.eyebrow}</p>
            <h1>{t.title}</h1>
            <p className="intro">{t.description}</p>
            <p className="badge">{t.fictional}</p>
            <Box component="form" onSubmit={review} noValidate className="application">
              <TextField id="applicant-name" label={t.name} required fullWidth value={name}
                onChange={(e) => setName(e.target.value)} error={attempted && !name.trim()}
                helperText={attempted && !name.trim() ? t.required : t.hint}
                slotProps={{ htmlInput: { dir: 'auto', maxLength: 80 } }} />
              <TextField id="program" label={t.program} select fullWidth value={program}
                onChange={(e) => setProgram(e.target.value)}
                slotProps={{ select: { MenuProps: { dir, lang: locale } } }}>
                {t.choices.map((choice, index) => <MenuItem key={choice} value={String(index)}>{choice}</MenuItem>)}
              </TextField>
              <Button type="submit" variant="contained" size="large" disableElevation className="review">{t.review}</Button>
            </Box>

            {/* The Dialog lives under <body>, not inside this locally scoped <main>. */}
            <Dialog open={open} onClose={() => setOpen(false)} dir={dir} lang={locale}
              aria-labelledby="review-title" aria-describedby="review-hint" fullWidth maxWidth="xs">
              <DialogTitle id="review-title">{t.reviewTitle}</DialogTitle>
              <DialogContent>
                <DialogContentText id="review-hint">{t.reviewHint}</DialogContentText>
                <dl className="summary">
                  <div><dt>{t.name}</dt><dd><bdi>{name.trim()}</bdi></dd></div>
                  <div><dt>{t.program}</dt><dd>{programName}</dd></div>
                  <div><dt data-testid="tracking-label">{t.tracking}</dt><dd><bdi dir="ltr" data-testid="tracking-code" className="code">IR-2048-A</bdi></dd></div>
                </dl>
              </DialogContent>
              <DialogActions><Button onClick={() => setOpen(false)}>{t.close}</Button></DialogActions>
            </Dialog>
          </main>
        </ThemeProvider>
      </CacheProvider>
    </div>
  );
}
