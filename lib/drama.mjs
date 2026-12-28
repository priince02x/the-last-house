// Original in-game dialogue. No user text is echoed or sent to a service.
// Triplets are English, Hinglish, Hindi; fictional names come from the fixed cast.
const tri=(en,mix,hi)=>({en,mix,hi});
export const voices=[
 tri('I came to lead, not follow.','Main lead karne aaya hoon, follow karne nahi.','मैं नेतृत्व करने आया हूँ, पीछे चलने नहीं।'),
 tri('A smile is not a contract.','Smile ka matlab contract nahi hota.','मुस्कान का मतलब समझौता नहीं होता।'),
 tri('The task board does the talking.','Task board hi jawab dega.','चुनौती का नतीजा जवाब देगा।'),
 tri('I care who stands beside me.','Mere liye saath nibhane wale matter karte hain.','मेरे लिए साथ निभाने वाले मायने रखते हैं।'),
 tri('I keep my options open.','Main apne options khule rakhta hoon.','मैं अपने विकल्प खुले रखता हूँ।'),
 tri('Drama later, tea first.','Drama baad mein, pehle chai.','नाटक बाद में, पहले चाय।'),
 tri('I take the scoreboard seriously.','Scoreboard ko main seriously leta hoon.','मैं अंकतालिका को गंभीरता से लेता हूँ।'),
 tri('Let us hear both sides.','Pehle dono ki baat sunte hain.','पहले दोनों पक्षों की बात सुनते हैं।')
];
export const lines={
 greet:[
 tri('Hey {name}, did you find the kitchen yet? This house is a maze.','Hey {name}, kitchen mila? Yeh ghar toh maze hai.','अरे {name}, रसोई मिली? यह घर भूलभुलैया है।'),
 tri('Good to see you. Which room would you claim as yours?','Achha laga tumhe dekh ke. Kaunsa room apna banaoge?','तुमसे मिलकर अच्छा लगा। कौन सा कमरा अपना बनाओगे?'),
 tri('Hello! Five minutes in and everyone looks like a politician.','Hello! Abhi se sab politician jaise lag rahe hain.','नमस्ते! अभी से सब नेता जैसे लग रहे हैं।'),
 tri('Pull up a chair. What is your first impression of the house?','Aao baitho. Ghar ka first impression kya hai?','आओ बैठो। घर कैसा लगा?')],
 humor:[
 tri('My secret strategy? Find the snacks before the alliances find me.','Meri secret strategy? Alliance se pehle snacks dhoondhna.','मेरी गुप्त योजना? गठबंधन से पहले नाश्ता ढूँढना।'),
 tri('If speeches won points, the sofa would already be champion.','Speech se points milte toh sofa ab tak champion hota.','भाषण से अंक मिलते तो सोफा अब तक विजेता होता।'),
 tri('I would nominate the alarm clock, but it is not a contestant.','Alarm clock ko nominate karta, par woh contestant nahi hai.','अलार्म घड़ी को नामांकित करता, मगर वह प्रतियोगी नहीं है।'),
 tri('Careful, {name}. One cup of tea and this house starts a coalition.','Sambhal ke {name}. Ek cup chai pe yahan coalition ban jaata hai.','संभलकर {name}। यहाँ एक कप चाय पर गठबंधन बन जाता है।')],
 food:[
 tri('A snack break sounds better than another speech. What are we making?','Ek aur speech se better snack break hai. Kya banayein?','एक और भाषण से अच्छा नाश्ता है। क्या बनाएँ?'),
 tri('I would share the last biscuit. A vote is a separate negotiation.','Aakhri biscuit share karunga. Vote ki deal alag hai.','आखिरी बिस्कुट बाँट दूँगा। वोट का समझौता अलग है।'),
 tri('The kitchen is neutral territory for me. No campaigning over dinner.','Kitchen neutral zone hai. Dinner par campaigning nahi.','रसोई निष्पक्ष जगह है। खाने पर प्रचार नहीं।')],
 broken:[
 tri('{name}, you broke that promise. I remember. Give me a reason to trust you again.','{name}, woh vaada toda tha tumne. Yaad hai. Ab bharosa kyun karun?','{name}, तुमने वह वादा तोड़ा था। याद है। फिर भरोसा क्यों करूँ?'),
 tri('I am not forgetting our deal just because the round changed.','Round badla hai, hamari tooti deal nahi bhooli.','दौर बदला है, टूटा समझौता नहीं भूला।'),
 tri('You can ask for my vote, but I will need actions, not another promise.','Vote maang sakte ho, par ab baatein nahi, actions chahiye.','वोट माँग सकते हो, लेकिन अब बातें नहीं, काम चाहिए।')],
 rival:[
 tri('You are doing well, {name}. That also makes you dangerous in the final.','Achha khel rahe ho {name}, par finale mein mere liye threat bhi ho.','अच्छा खेल रहे हो {name}, पर फाइनल में मेरे लिए चुनौती भी हो।'),
 tri('I respect your game. I am not handing you the trophy, though.','Tumhara game respect karta hoon. Trophy gift nahi karunga.','तुम्हारे खेल का सम्मान है, मगर ट्रॉफी उपहार नहीं दूँगा।'),
 tri('One good task does not earn a permanent alliance.','Ek achha task permanent alliance nahi dilata.','एक अच्छी चुनौती स्थायी गठबंधन नहीं दिलाती।')],
 vulnerable:[
 tri('I need support this round, {name}. What can we actually agree on?','{name}, iss round support chahiye. Kya real deal ho sakti hai?','{name}, इस दौर में समर्थन चाहिए। क्या समझौता हो सकता है?'),
 tri('No big speeches. If we both survive the vote, we can talk again.','Badi speech nahi. Dono vote se bache toh phir baat karenge.','बड़े भाषण नहीं। दोनों बच गए तो फिर बात करेंगे।'),
 tri('I cannot win this round alone. I am willing to hear your offer.','Akele yeh round nahi jeet sakta. Tumhara offer sununga.','अकेले यह दौर नहीं जीत सकता। तुम्हारा प्रस्ताव सुनूँगा।')],
 thanks:[
 tri('That means something to me. I will remember it when voting.','Yeh mere liye matter karta hai. Vote ke time yaad rahega.','यह मेरे लिए मायने रखता है। वोट के समय याद रहेगा।'),
 tri('Thanks, {name}. I would rather earn trust than demand it.','Thanks {name}. Trust maangne se better earn karna hai.','धन्यवाद {name}। भरोसा माँगने से बेहतर कमाना है।'),
 tri('Appreciated. Let us keep the game fair.','Shukriya. Game fair rakhte hain.','शुक्रिया। खेल निष्पक्ष रखें।')],
 ally:[
 tri('You backed me when it mattered. I have not forgotten.','Jab zaroorat thi tumne saath diya. Bhoola nahi.','ज़रूरत के समय तुमने साथ दिया। भूला नहीं।'),
 tri('I trust you more than I did on day one. Keep it that way.','Pehle se zyada trust hai tum par. Aise hi rehne do.','पहले से ज्यादा भरोसा है तुम पर। इसे बनाए रखो।'),
 tri('We can protect each other without telling the whole house.','Bina poore ghar ko bataye ek dusre ko support kar sakte hain.','पूरे घर को बताए बिना एक-दूसरे का साथ दे सकते हैं।')],
 skeptical:[
 tri('Nice pitch, {name}. What happens when keeping that deal costs you points?','Pitch mast hai {name}. Jab deal nibhaane se points ka nuksan ho, tab?','अच्छी बात है {name}। जब समझौते से अंक कम हों, तब?'),
 tri('I am listening, but my vote is not for sale.','Sun raha hoon, par mera vote bikau nahi.','सुन रहा हूँ, पर मेरा वोट बिकाऊ नहीं।'),
 tri('Everyone suddenly wants loyalty before nominations. Funny timing.','Nomination se pehle sabko loyalty yaad aa gayi. Wah timing.','नामांकन से पहले सबको वफादारी याद आ गई। अजीब समय है।')],
 calm:[
 tri('Let us talk about the game, not make it personal.','Game ki baat karo, personal mat karo.','खेल की बात करें, व्यक्तिगत नहीं।'),
 tri('I hear you. We do not have to agree on everything.','Tumhari baat suni. Har cheez par agree zaroori nahi.','तुम्हारी बात सुनी। हर बात पर सहमति जरूरी नहीं।'),
 tri('Take a breath. We can disagree without a fight.','Ek saans lo. Bina lade disagreement ho sakta hai.','एक साँस लो। बिना लड़े असहमति हो सकती है।')],
 neutral:[
 tri('Tell me something, {name}. Are you playing for the next round or the trophy?','Batao {name}, agle round ke liye khel rahe ho ya trophy ke liye?','बताओ {name}, अगले दौर के लिए खेल रहे हो या ट्रॉफी के लिए?'),
 tri('I am still reading the room. What do you make of the others?','Abhi ghar ka mood samajh raha hoon. Baaki log kaise lage?','अभी घर का माहौल समझ रहा हूँ। बाकी लोग कैसे लगे?'),
 tri('I have not decided yet. What matters most to you in this game?','Abhi decide nahi kiya. Tumhare liye game mein sabse important kya hai?','अभी फैसला नहीं किया। तुम्हारे लिए खेल में सबसे जरूरी क्या है?')],
};
export function dramaLine(kind,lang,name,index){
 const pool=lines[kind]||lines.neutral;
 return pool[index%pool.length][lang].replaceAll('{name}',name);
}
export function moodOf(s,id,other,b){
 const trust=s.trust[id]?.[other]||0;
 const recent=b.mem.filter(e=>e.other===other);
 const broken=recent.filter(e=>e.kind==='broken').length;
 const support=recent.filter(e=>['kept','gift','saved'].includes(e.kind)).length;
 const me=s.people[id],them=s.people[other];
 const gap=(them?.task||them?.score||0)-(me?.task||me?.score||0);
 return {trust,broken,support,gap, tone:broken&&trust<2?'hurt':trust<-2?'guarded':gap>20?'competitive':trust>2||support?'warm':'neutral'};
}
