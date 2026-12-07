/**
 * Sacred days that get a morning reminder with a suggested mantra.
 *
 * Dates are for India (New Delhi, IST), taken from Drik Panchang. Ekadashi
 * uses the Smarta (main) fasting date. Where a festival falls on a Purnima,
 * the festival replaces the Purnima entry so there is one reminder per day.
 * Extend this table (or move it to the remote catalog) before 2028.
 */
import { toLocalDateString } from '@/shared/lib/dateHelpers';

export type ObservanceKind = 'ekadashi' | 'purnima' | 'festival';

export type Observance = {
  date: string; // 'yyyy-mm-dd'
  kind: ObservanceKind;
  name: string;
  nameHi: string;
  mantraId: string;
};

const VISHNU = 'om-namo-bhagavate-vasudevaya';
const GAYATRI = 'gayatri-mantra';

const ek = (date: string, name: string, nameHi: string): Observance => ({
  date,
  kind: 'ekadashi',
  name: `${name} Ekadashi`,
  nameHi: `${nameHi} एकादशी`,
  mantraId: VISHNU,
});

const pu = (date: string, name: string, nameHi: string): Observance => ({
  date,
  kind: 'purnima',
  name: `${name} Purnima`,
  nameHi: `${nameHi} पूर्णिमा`,
  mantraId: GAYATRI,
});

const fest = (date: string, name: string, nameHi: string, mantraId: string): Observance => ({
  date,
  kind: 'festival',
  name,
  nameHi,
  mantraId,
});

export const OBSERVANCES: readonly Observance[] = [
  ek('2026-12-20', 'Mokshada', 'मोक्षदा'),
  pu('2026-12-23', 'Margashirsha', 'मार्गशीर्ष'),

  ek('2027-01-03', 'Saphala', 'सफला'),
  fest('2027-01-15', 'Makar Sankranti', 'मकर संक्रांति', 'om-suryaya-namah'),
  ek('2027-01-18', 'Pausha Putrada', 'पौष पुत्रदा'),
  pu('2027-01-22', 'Pausha', 'पौष'),
  ek('2027-02-02', 'Shattila', 'षटतिला'),
  fest('2027-02-11', 'Vasant Panchami', 'वसंत पंचमी', 'om-aim-saraswatyai-namah'),
  ek('2027-02-17', 'Jaya', 'जया'),
  pu('2027-02-20', 'Magha', 'माघ'),
  ek('2027-03-04', 'Vijaya', 'विजया'),
  fest('2027-03-06', 'Maha Shivaratri', 'महाशिवरात्रि', 'om-namah-shivaya'),
  ek('2027-03-18', 'Amalaki', 'आमलकी'),
  pu('2027-03-22', 'Phalguna', 'फाल्गुन'),
  ek('2027-04-02', 'Papamochani', 'पापमोचनी'),
  fest('2027-04-07', 'Chaitra Navratri begins', 'चैत्र नवरात्रि आरंभ', 'om-dum-durgayei-namaha'),
  fest('2027-04-15', 'Ram Navami', 'राम नवमी', 'sri-rama-jaya-rama'),
  ek('2027-04-17', 'Kamada', 'कामदा'),
  fest('2027-04-20', 'Hanuman Jayanti', 'हनुमान जयंती', 'om-ham-hanumate-namah'),
  ek('2027-05-02', 'Varuthini', 'वरूथिनी'),
  ek('2027-05-16', 'Mohini', 'मोहिनी'),
  fest('2027-05-20', 'Buddha Purnima', 'बुद्ध पूर्णिमा', 'namo-buddhaya'),
  ek('2027-06-01', 'Apara', 'अपरा'),
  ek('2027-06-14', 'Nirjala', 'निर्जला'),
  pu('2027-06-18', 'Jyeshtha', 'ज्येष्ठ'),
  ek('2027-06-30', 'Yogini', 'योगिनी'),
  ek('2027-07-14', 'Devshayani', 'देवशयनी'),
  fest('2027-07-18', 'Guru Purnima', 'गुरु पूर्णिमा', 'guru-brahma'),
  ek('2027-07-29', 'Kamika', 'कामिका'),
  ek('2027-08-12', 'Shravana Putrada', 'श्रावण पुत्रदा'),
  pu('2027-08-17', 'Shravana', 'श्रावण'),
  fest('2027-08-25', 'Krishna Janmashtami', 'कृष्ण जन्माष्टमी', 'hare-krishna'),
  ek('2027-08-28', 'Aja', 'अजा'),
  fest('2027-09-04', 'Ganesh Chaturthi', 'गणेश चतुर्थी', 'vakratunda-mahakaya'),
  ek('2027-09-11', 'Parivartini', 'परिवर्तिनी'),
  pu('2027-09-15', 'Bhadrapada', 'भाद्रपद'),
  ek('2027-09-26', 'Indira', 'इन्दिरा'),
  fest('2027-09-30', 'Sharad Navratri begins', 'शारदीय नवरात्रि आरंभ', 'om-dum-durgayei-namaha'),
  fest('2027-10-09', 'Dussehra', 'दशहरा', 'sri-rama-jaya-rama'),
  ek('2027-10-11', 'Papankusha', 'पापांकुशा'),
  pu('2027-10-15', 'Sharad', 'शरद'),
  ek('2027-10-25', 'Rama', 'रमा'),
  fest('2027-10-29', 'Diwali', 'दीपावली', 'om-shri-mahalakshmyai-namah'),
  ek('2027-11-10', 'Devutthana', 'देवउठनी'),
  fest(
    '2027-11-14',
    'Kartik Purnima · Guru Nanak Jayanti',
    'कार्तिक पूर्णिमा · गुरु नानक जयंती',
    'waheguru',
  ),
  ek('2027-11-24', 'Utpanna', 'उत्पन्ना'),
  ek('2027-12-09', 'Mokshada', 'मोक्षदा'),
  pu('2027-12-13', 'Margashirsha', 'मार्गशीर्ष'),
  ek('2027-12-23', 'Saphala', 'सफला'),
];

/** Observances from `today` (inclusive) up to `windowDays` ahead, at most `limit`, in date order. */
export function upcomingObservances(
  today: string,
  { limit = 10, windowDays = 60 }: { limit?: number; windowDays?: number } = {},
  table: readonly Observance[] = OBSERVANCES,
): Observance[] {
  const end = new Date(`${today}T00:00:00`);
  end.setDate(end.getDate() + windowDays);
  const endIso = toLocalDateString(end);
  return table.filter((o) => o.date >= today && o.date <= endIso).slice(0, limit);
}
