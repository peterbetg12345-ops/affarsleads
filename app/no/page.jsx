import {HomePage} from '../page';

export const metadata = {
  title: 'Affärsleads — Vi starter samtalene. Dere gjør forretningene.',
  description: 'Vi hjelper B2B-bedrifter med å nå de rette beslutningstakerne. Kontaktlister, e-posttekster, utsendelser og oppfølging.',
  alternates: {canonical: '/no', languages: {sv: '/', nb: '/no', 'x-default': '/'}},
  openGraph: {
    title: 'Affärsleads — Vi starter samtalene. Dere gjør forretningene.',
    description: 'Kontaktlister, e-posttekster, utsendelser og oppfølging for B2B.',
    type: 'website', url: '/no', locale: 'nb_NO', alternateLocale: 'sv_SE'
  }
};

export default function Page() {
  return <HomePage norwegian />;
}
