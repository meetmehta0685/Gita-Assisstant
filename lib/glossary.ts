// Hinglish and Gujlish are Hindi and Gujarati typed in English letters. The embedding
// model understands them poorly, so we add English hints for common words before searching:
//   "gussa aata hai" -> "gussa aata hai (anger)"
// Matching is by the start of a word, so "bhatak" also covers "bhatakta" and "bhatakti".
// "=" means the whole word must match.
const WORDS: Record<string, string> = {
  // feelings
  "anger": "guss krodh naraz chidh chid",
  "fear": "=dar =darr darta darti dar_lag ghabra bik =bhay beek =bhai_lage",
  "anxiety and worry": "chinta tension fikar fikr pareshan bechain ulzan",
  "sadness": "dukh dukhi udaas udas =gam rona radvu nirash hatash bhangi",
  "loneliness": "akela akeli akelapan ekla eklo ekli ekalta",
  "jealousy": "jalan jealous irsha eershya adekhai jalti",
  "guilt and regret": "pachta pasta pastavo guilt afsos sharmind",
  "ego and pride": "ahankar abhiman ghamand ghamandi =ego abhimaan",
  "laziness": "aalas alas aalsi aalsu alsi susti",
  "greed": "lalach lobh laalach",
  "hatred": "nafrat nafarat dhikkar",
  "love": "pyaar =pyar =prem mohabbat",
  "desire and craving": "ichha iccha =lat vasna talab",
  "self-control": "kabu kaabu qaabu control sanyam",
  "self-confidence": "bharosa aatmavishwas atmavishvas bharoso himmat",
  "faith": "shraddha vishwas vishvas aastha",
  "peace": "shanti shaanti sukoon sukun =chain",
  "tired and burned out": "thak thaki thakan kantal",
  // mind and habits
  "mind": "=mann =man =dimag dimaag =magaj",
  "wandering, restless": "bhatak bhatk bhatkya chanchal",
  "concentration, meditation": "dhyan dhyaan focus ekagra",
  "overthinking": "sochta sochti soch vichar vicharo",
  "sleep": "neend =nind ungh oongh =sona",
  "habit, addiction": "aadat =adat =tev vyasan nasha nasho",
  "postponing work": "taalta taalti =taal talya taltaa tal_deta",
  "eating, food": "khana khau khava khaava khavanu =khorak",
  "body weight": "vajan wajan motapa",
  "forgiveness": "=maaf maafi =maf mafi",
  "change": "badlav badlaav badlaao parivartan",
  // work and study
  "exam, study": "padhai pariksha pareeksha bhanvanu abhyas imtihan",
  "failure": "=fail nakam napass naapaas asafal nishfal =haar",
  "success": "safal kamyab successful safalta",
  "hard work": "mehnat mahenat",
  "result": "natija nateeja parinam =fal =phal",
  "job, work": "naukri nokri =kaam =kam dhandho dhandha office",
  "career choice": "career karkirdi",
  "renouncing the world": "sanyas sannyas",
  "money": "paisa paise paiso =dhan",
  "duty, responsibility": "farz =faraj zimmedari jimmedari javabdari jawabdari",
  "loss": "nuksan nuksaan khot",
  "expectations": "apeksha ummeed umeed",
  "decision": "faisla nirnay nakki",
  "confused, does not understand": "samajh samjatu samjatu samjan muzavan munjhvan moonjhvan uljhan",
  "purpose": "maksad uddeshya hetu lakshya",
  "time": "samay =waqt =vakhat",
  "helping others": "madad =seva",
  // people
  "friends": "=dost doston =mitra mitro bhaibandh",
  "parents": "=maa =papa mummy maa-baap mata-pita =mata =pita =baap",
  "family": "parivar kutumb gharwale gharvala =ghar",
  "marriage": "shaadi =shadi lagna vivah =pati =patni",
  "fight, quarrel": "jhagda jhaghda jhagdo ladai zaghda",
  "criticism, insult": "burai =ninda apman beizzati bezati taana tana_mare",
  "what people say": "log_kya loko_shu",
  "betrayal": "dhokha dhoka dhokho dago vishwasghat",
  "breakup": "breakup =judai chhod_diya chodi_didhu",
  "death, mourning": "maut =mrityu =mrutyu =maran guzar_ga gujri_g dehant avsan =mar_ga",
  // moral
  "mistake, wrongdoing": "galti galati =bhul =bhool =paap =pap =gunah",
  "truth and lies": "=sach =sachu jhooth =juth jhuth",
  "God": "bhagwan bhagvan =ishwar =prabhu =krishna",
  "future": "bhavishya",
  "past": "=pehle pehla ateet bhutkal",
  "soul": "=aatma =atma",
};

// The same idea for Gujarati script, which the model reads less well than Hindi.
const GUJARATI: Record<string, string> = {
  "anger": "ગુસ્સ ક્રોધ નારાજ ચીડ",
  "fear": "ડર બીક ભય ગભરા",
  "anxiety and worry": "ચિંતા ટેન્શન બેચેન",
  "sadness": "દુઃખ દુ:ખ દુખ ઉદાસ ગમગીન નિરાશ હતાશ ભાંગી રડવ",
  "loneliness": "એકલ",
  "jealousy": "ઈર્ષ્યા ઈર્ષા અદેખાઈ",
  "guilt and regret": "પસ્તાવ અપરાધભાવ શરમ",
  "ego and pride": "અભિમાન અહંકાર ઘમંડ",
  "laziness": "આળસ",
  "greed": "લાલચ લોભ",
  "hatred": "નફરત ધિક્કાર",
  "love": "પ્રેમ",
  "desire and craving": "ઈચ્છા ઇચ્છા લત વાસના",
  "self-control": "કાબૂ કાબુ સંયમ",
  "self-confidence": "આત્મવિશ્વાસ ભરોસ હિંમત",
  "faith": "શ્રદ્ધા વિશ્વાસ આસ્થા",
  "peace": "શાંતિ",
  "tired and burned out": "થાક કંટાળ",
  "mind": "=મન =મગજ",
  "wandering, restless": "ભટક ચંચળ",
  "concentration, meditation": "ધ્યાન એકાગ્ર",
  "overthinking": "વિચાર",
  "sleep": "ઊંઘ ઉંઘ",
  "habit, addiction": "ટેવ આદત વ્યસન નશો",
  "postponing work": "ટાળ",
  "eating, food": "ખાવ ખોરાક",
  "body weight": "વજન",
  "forgiveness": "માફ",
  "change": "બદલાવ પરિવર્તન",
  "exam, study": "પરીક્ષા ભણવ અભ્યાસ",
  "failure": "નાપાસ નિષ્ફળ =હાર",
  "success": "સફળ",
  "hard work": "મહેનત",
  "result": "પરિણામ",
  "job, work": "નોકરી =કામ ધંધ ઓફિસ",
  "career choice": "કારકિર્દી કરિયર",
  "renouncing the world": "સંન્યાસ સન્યાસ",
  "money": "પૈસ",
  "duty, responsibility": "ફરજ જવાબદારી",
  "loss": "નુકસાન નુકશાન ખોટ",
  "expectations": "અપેક્ષા",
  "decision": "નિર્ણય",
  "confused, does not understand": "સમજાતું મૂંઝવણ મુંઝવણ",
  "purpose": "હેતુ ધ્યેય ઉદ્દેશ",
  "helping others": "મદદ સેવા",
  "friends": "મિત્ર દોસ્ત",
  "parents": "મમ્મી પપ્પા માતા પિતા",
  "family": "પરિવાર કુટુંબ",
  "marriage": "લગ્ન =પતિ =પત્ની",
  "fight, quarrel": "ઝઘડ ઝગડ",
  "criticism, insult": "ટીકા અપમાન નિંદા",
  "what people say": "લોકો_શું",
  "betrayal": "દગો વિશ્વાસઘાત",
  "death, mourning": "મૃત્યુ મોત મરણ ગુજરી_ગ અવસાન શોક",
  "mistake, wrongdoing": "ભૂલ પાપ",
  "truth and lies": "સાચું જૂઠ ખોટું_બોલ",
  "God": "ભગવાન ઈશ્વર પ્રભુ",
  "future": "ભવિષ્ય",
  "past": "ભૂતકાળ",
  "soul": "આત્મા",
};

const RULES = [...Object.entries(WORDS), ...Object.entries(GUJARATI)].flatMap(([english, words]) =>
  words.split(/\s+/).map((w) => {
    const whole = w.startsWith("=");
    const body = w.replace(/^=/, "").replace(/_/g, "\\s+");
    return { english, pattern: new RegExp(`(?<![\\p{L}\\p{M}])${body}${whole ? "(?![\\p{L}\\p{M}])" : ""}`, "iu") };
  }),
);

// Very common Hindi and Gujarati words. They tell us the text is not plain English.
const ROMANISED = /\b(hai|hain|hoon|hun|nahi|nahin|mera|mere|meri|mujhe|mujhko|main|maine|kya|kaise|kyu|kyun|karu|karun|raha|rahi|chhe|che|chu|chhu|mane|maru|mara|mari|nathi|thay|kem|shu|ane|hu|khud|bahut|bahu)\b/i;

export function isRomanised(text: string) {
  return !/[^\u0000-\u024f\u2000-\u206f]/.test(text) && ROMANISED.test(text);
}

export function addEnglishHints(text: string) {
  if (!isRomanised(text) && !/\p{Script=Gujarati}/u.test(text)) return text;
  const hints = [...new Set(RULES.filter((r) => r.pattern.test(text)).map((r) => r.english))];
  return hints.length ? `${hints.join(", ")}. ${text}` : text;
}
