// Procedural, bounded dialogue for the lightweight mode. No player input is echoed.
// Independent personality + current state + witnessed events produce different turns.
const t=(en,mix,hi)=>({en,mix,hi});
const pick=(a,n)=>a[((n%a.length)+a.length)%a.length];
const names=['Veer','Tara','Kabir','Isha','Armaan','Riya','Aman','Kiara'];
const approaches=[
 t('Listen','Sun','सुनो'),t('Honestly','Sach bolun','सच कहूँ'),t('Look','Dekh','देखो'),
 t('Between us','Apne beech ki baat','हमारे बीच की बात'),t('One thing','Ek baat','एक बात'),
 t('Arey','Arey','अरे'),t('Think about it','Soch ke dekho','सोचकर देखो'),t('Fair enough','Theek hai','ठीक है')
];
const questions={
 greet:[t('Kitchen or terrace first?','Kitchen chalein ya terrace?','रसोई चलें या छत पर?'),t('How are you finding the house?','Ghar kaisa lag raha hai?','घर कैसा लग रहा है?'),t('What brought you into the game?','Game mein kis liye aaye ho?','इस खेल में किसलिए आए हो?'),t('Finding your feet yet?','Ghar ki aadat padi?','घर की आदत पड़ी?')],
 humor:[t('Should I campaign for a pillow instead?','Takiye ke liye campaign karun kya?','तकिए के लिए प्रचार करूँ क्या?'),t('The sofa has more fans than me.','Sofa ke mere se zyada fans hain.','सोफे के मेरे से ज्यादा प्रशंसक हैं।'),t('If tea earned votes, we would all be finalists.','Chai se votes milte toh sab finalist hote.','चाय से वोट मिलते तो सब फाइनल में होते।'),t('My alliance with the fridge is going beautifully.','Fridge ke saath mera alliance mast chal raha hai.','फ्रिज के साथ मेरा गठबंधन खूब चल रहा है।'),t('The trophy better come with a snack coupon.','Trophy ke saath snack coupon bhi hona chahiye.','ट्रॉफी के साथ नाश्ते का कूपन भी मिलना चाहिए।')],
 food:[t('Make mine without sugar.','Meri bina sugar wali.','मेरी बिना चीनी वाली।'),t('Tea sounds good, but who is doing dishes?','Chai theek hai, bartan kaun dhoyega?','चाय ठीक है, बर्तन कौन धोएगा?'),t('I vote for a snack break.','Mera vote snack break ko.','मेरा वोट नाश्ते के लिए।'),t('First food, then politics.','Pehle khana, phir politics.','पहले खाना, फिर राजनीति।')],
 winner:[t('The jury matters more than promises right now.','Jury ko impress karna zyada zaroori hai.','अभी ज्यूरी का भरोसा ज्यादा जरूरी है।'),t('I want to reach the final on my own merit.','Apne dum par finale tak jaana hai.','अपने दम पर फाइनल तक पहुँचना है।'),t('One bad vote can change every prediction.','Ek galat vote poora prediction badal dega.','एक गलत वोट पूरा अनुमान बदल देगा।')],
 task:[t('Strength points matter. How are you approaching the task?','Strength points important hain. Task ka plan kya hai?','शक्ति अंक जरूरी हैं। चुनौती की योजना क्या है?'),t('I care about the result, not the loudest speech.','Mujhe result se matlab hai, loud speech se nahi.','मुझे नतीजे से मतलब है, भाषण से नहीं।'),t('Keep an eye on the rules before taking a risk.','Risk lene se pehle rules dekh lena.','जोखिम लेने से पहले नियम देख लेना।')],
 repair:[t('Show me with your next move.','Agli move mein dikha do.','अगले कदम में दिखा दो।'),t('We can start again, slowly.','Dheere dheere dobara trust banate hain.','धीरे-धीरे फिर भरोसा बनाते हैं।'),t('I will listen, but I need some time.','Sununga, par thoda time chahiye.','सुनूँगा, पर थोड़ा समय चाहिए।')],
 thanks:[t('I appreciate that.','Achha laga sun ke.','यह सुनकर अच्छा लगा।'),t('Keep that energy in the next round.','Agle round mein bhi aise hi rehna.','अगले दौर में भी ऐसे रहना।'),t('That was kind of you.','Yeh achhi baat hai tumhari.','यह तुम्हारी अच्छी बात है।')],
 location:[t('The library is quieter if you want to talk.','Baat karni ho toh library zyada shaant hai.','बात करनी हो तो पुस्तकालय शांत है।'),t('The garden is a good place to take a breath.','Garden mein thoda relax kar sakte hain.','बगीचे में थोड़ा आराम कर सकते हैं।'),t('The lounge is where everyone gathers.','Lounge mein sab ikattha hote hain.','बैठक में सब इकट्ठा होते हैं।')],
 personal:[t('Off the scoreboard, I just want people to be genuine.','Game ke bahar bas genuine log pasand hain.','खेल से परे मुझे सच्चे लोग पसंद हैं।'),t('I like a quiet moment before the show gets loud.','Show shuru hone se pehle thodi shanti pasand hai.','शोर शुरू होने से पहले थोड़ी शांति पसंद है।'),t('I am learning who I can trust here.','Yahan dekh raha hoon kis par trust kar sakta hoon.','यहाँ समझ रहा हूँ किस पर भरोसा कर सकता हूँ।')],
};
export function extraIntent(text){
 const m=String(text);
 if(/\b(win|winner|trophy|champion|finale|finalist)\b|jeet|जीत|विजेता/i.test(m))return 'winner';
 if(/challenge|\btask\b|strength|score|points|चुनौती|अंक|टास्क/i.test(m))return 'task';
 if(/where|room|kahan|kidhar|library|garden|terrace|कहाँ|किधर|कमरा/i.test(m))return 'location';
 if(/hobby|favorite|favourite|pasand|intro|yourself|kaun ho|पसंद|शौक/i.test(m))return 'personal';
 return '';
}
export function compose(s,id,from,kind,lang,brain,mood,nonce){
 const target=names[from]||'friend', alive=s.people.filter(p=>p.state==='in').length;
 const lead=pick(approaches,id+nonce)[lang];
 const bank=questions[kind];
 if(bank){
  const body=pick(bank,nonce)[lang];
  return nonce%3===0?target+', '+body:nonce%3===1?lead+', '+body:body;
 }
 const pledge=s.offers.some(o=>o.from===id&&o.to===from&&o.ok);
 const b=mood.broken>0&&mood.trust<2;
 const facts=b?t('I have not forgotten our broken deal.','Woh tooti deal abhi bhi yaad hai.','वह टूटा वादा अब भी याद है।'):
  pledge?t('Our accepted promise still matters.','Hamari accepted Pakka deal abhi bhi matter karti hai.','हमारा स्वीकार किया हुआ वादा अब भी मायने रखता है।'):
  alive===2?t('Only two finalists remain.','Ab bas do finalist bache hain.','अब केवल दो फ़ाइनलिस्ट बचे हैं।'):
  t(alive+' contestants are still in the house.',alive+' contestants abhi ghar mein hain.','अभी घर में '+alive+' प्रतियोगी हैं।');
 const asks=[
  t('Tell me one good reason to back you.','Ek solid reason do tumhe support karun.','तुम्हारा साथ देने की एक वजह बताओ।'),
  t('What is your plan if the vote goes wrong?','Vote ulta pada toh plan kya hai?','वोट उलटा पड़ा तो योजना क्या है?'),
  t('What are you bringing to this alliance?','Alliance mein meri taraf se kya expect hai aur tum kya doge?','गठबंधन में तुम क्या योगदान दोगे?'),
  t('I would rather judge actions than speeches.','Speech nahi, action dekhunga.','भाषण नहीं, काम देखूँगा।'),
  t('Are you thinking about the next task or the final?','Agla task soch rahe ho ya finale?','अगली चुनौती सोच रहे हो या फाइनल?'),
  t('A deal must help us both.','Deal se dono ka faayda hona chahiye.','समझौते से दोनों का फायदा होना चाहिए।')
 ];
 if(['vote','alliance','plan','neutral','ally','skeptical','rival','broken','vulnerable'].includes(kind)){
  const body=pick(asks,nonce)[lang];
  const variants=[target+', '+facts[lang]+' '+body,lead+', '+body+' '+facts[lang],facts[lang]+' '+body];
  return pick(variants,Math.floor(nonce/2)).slice(0,150);
 }
 return '';
}
