import type { Language } from "@/lib/language";

type Words = { crisis: string; abuse: string; none: string; busy: string; noAi: string; step: string };

// Fixed messages, written by hand in every language so they never depend on the AI.
export const WORDS: Record<Language, Words> = {
  english: {
    crisis: "I'm really glad you wrote this. You don't have to carry it alone. Please talk to someone right now. These calls are free, day and night.",
    abuse: "I'm sorry this is happening. It is not your fault, and you deserve to be safe. These people can help you now, day and night.",
    busy: "The free AI service is busy, and I'm not sure enough to pick a shlok on my own. Please try again in a few minutes.",
    none: "I couldn't find a shlok that honestly fits this. Try telling me what is troubling you, in a sentence or two.",
    noAi: "The explanation isn't available right now. This is the closest shlok I found.",
    step: "One small step",
  },
  hindi: {
    crisis: "अच्छा हुआ कि आपने यह लिखा। आपको यह अकेले नहीं सहना है। कृपया अभी किसी से बात करें। ये कॉल मुफ़्त हैं, दिन-रात।",
    abuse: "मुझे दुख है कि आपके साथ ऐसा हो रहा है। इसमें आपकी कोई गलती नहीं है। ये लोग अभी आपकी मदद कर सकते हैं, दिन-रात।",
    busy: "मुफ़्त AI सेवा अभी व्यस्त है, और मैं अकेले सही श्लोक चुनने के लिए पक्का नहीं हूँ। कृपया कुछ मिनट बाद फिर कोशिश करें।",
    none: "मुझे ऐसा कोई श्लोक नहीं मिला जो सच में इससे जुड़ता हो। एक-दो वाक्यों में बताइए कि आपको क्या परेशान कर रहा है।",
    noAi: "अभी इसका अर्थ समझाना संभव नहीं है। यह सबसे मिलता-जुलता श्लोक है।",
    step: "एक छोटा कदम",
  },
  hinglish: {
    crisis: "Achha hua ki aapne yeh likha. Aapko yeh akele nahi sehna hai. Please abhi kisi se baat karein. Yeh calls free hain, din-raat.",
    abuse: "Mujhe dukh hai ki aapke saath aisa ho raha hai. Isme aapki koi galti nahi hai. Yeh log abhi aapki madad kar sakte hain, din-raat.",
    busy: "Free AI service abhi busy hai, aur main akele sahi shlok chunne ke liye sure nahi hoon. Please kuch minute baad phir try karein.",
    none: "Mujhe aisa koi shlok nahi mila jo sach mein isse judta ho. Ek-do line mein bataiye ki aapko kya pareshan kar raha hai.",
    noAi: "Abhi iska matlab samjhana possible nahi hai. Yeh sabse milta-julta shlok hai.",
    step: "Ek chhota kadam",
  },
  gujarati: {
    crisis: "સારું થયું કે તમે આ લખ્યું. તમારે આ એકલા સહન કરવાની જરૂર નથી. કૃપા કરીને હમણાં જ કોઈની સાથે વાત કરો. આ કૉલ મફત છે, દિવસ-રાત.",
    abuse: "તમારી સાથે આવું થાય છે તેનું મને દુઃખ છે. આમાં તમારો કોઈ વાંક નથી. આ લોકો હમણાં જ તમારી મદદ કરી શકે છે, દિવસ-રાત.",
    busy: "મફત AI સેવા હમણાં વ્યસ્ત છે, અને યોગ્ય શ્લોક કયો છે તેની મને પૂરી ખાતરી નથી. કૃપા કરીને થોડી મિનિટ પછી ફરી પ્રયત્ન કરો.",
    none: "મને એવો કોઈ શ્લોક ન મળ્યો જે ખરેખર આની સાથે જોડાય. એક-બે વાક્યમાં કહો કે તમને શું પરેશાન કરે છે.",
    noAi: "હમણાં આનો અર્થ સમજાવવો શક્ય નથી. આ સૌથી નજીકનો શ્લોક છે.",
    step: "એક નાનું પગલું",
  },
  gujlish: {
    crisis: "Saru thayu ke tame aa lakhyu. Tamare aa ekla sahan karvani jarur nathi. Please hamna j koi ni sathe vaat karo. Aa calls free che, divas-raat.",
    abuse: "Tamari sathe aavu thay che enu mane dukh che. Aama tamaro koi vaank nathi. Aa loko hamna j tamari madad kari shake che, divas-raat.",
    busy: "Free AI service hamna busy che, ane sacho shlok kayo che eni mane puri khatri nathi. Please thodi minute pachi fari try karo.",
    none: "Mane evo koi shlok na malyo je kharekhar aani sathe joday. Ek-be line ma kaho ke tamne shu pareshan kare che.",
    noAi: "Hamna aano arth samjavvo shakya nathi. Aa sauthi najik no shlok che.",
    step: "Ek nanu paglu",
  },
};
