'use client';
import {useEffect, useState} from 'react';

const storageKey = 'afl_language';

export default function LanguagePicker({norwegian}) {
  const [prompt, setPrompt] = useState(false);

  useEffect(() => {
    try {
      setPrompt(!localStorage.getItem(storageKey));
    } catch {
      setPrompt(true);
    }
  }, []);

  function remember(language, event) {
    try { localStorage.setItem(storageKey, language); } catch {}
    setPrompt(false);
    if ((language === 'nb') === norwegian) event.preventDefault();
  }

  const languages = [
    {code: 'sv', href: '/', name: 'Sverige', flag: '🇸🇪', current: !norwegian},
    {code: 'nb', href: '/no', name: 'Norge', flag: '🇳🇴', current: norwegian},
  ];

  function links(showNames) {
    return languages.map(({code, href, name, flag, current}) =>
      <a key={code} href={href} hrefLang={code} lang={code} aria-label={name}
        aria-current={current ? 'page' : undefined} onClick={event => remember(code, event)}>
        <span aria-hidden="true">{flag}</span>{showNames && ' ' + name}
      </a>
    );
  }

  return <div className="country-picker">
    <div className="country-options country-switch" role="group" aria-label={norwegian ? 'Velg språk' : 'Välj språk'}>
      {links(false)}
    </div>
    {prompt && <aside className="country-prompt" aria-label="Välj språk / Velg språk">
      <strong>Välj språk <span aria-hidden="true">/</span> <span lang="nb">Velg språk</span></strong>
      <div className="country-options">{links(true)}</div>
    </aside>}
  </div>;
}
