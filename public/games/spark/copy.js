(function(root){
  'use strict';
  const lang=document.documentElement.lang;
  const n=new Intl.NumberFormat(lang==='fa'?'fa-IR':lang==='ar'?'ar-OM-u-nu-arab':'en',{useGrouping:false});
  const f=x=>n.format(x);
  const rtl=(a,b,c,d)=>[`▢ + ○ = ${f(a)}`,`▢ + ○ + ○ = ${f(b)}`,`${f(c)} × ▢ + ${f(d)} × ○ = ؟`];
  const pairs=(a,b,c,q='?')=>[`A + B = ${f(a)}`,`B + C = ${f(b)}`,`A + C = ${f(c)}`,`B + C = ${q}`];
  const copies={
    fa:{
      categories:['الگو','تجسم فضایی','حافظه','استدلال کلامی','منطق عددی'],
      levels:['دست‌گرمی','چالشی','حرفه‌ای'],separator:'، ',
      glyphs:['دایره','مثلث','مربع','لوزی','گل','ستاره','ماه','بعلاوه'],remember:'ترتیب شکل‌ها رو به خاطر بسپار.',
      series:'کدوم عدد دنباله رو کامل می‌کنه؟',
      patterns:[(a,b,c)=>`اول ${f(b)} تا اضافه می‌شه و بعد هر فاصله ${f(c)} تا بیشتر از قبلیه.`,(a,b,c)=>`جایگاه‌های یکی‌درمیون جداگانه جلو می‌رن: یکی هر بار ${f(b)} تا، اون یکی ${f(c)} تا.`,(a,b)=>`از ${f(a)} شروع کن و هر بار ${f(b)} تا اضافه کن؛ عددهای دوم، چهارم و ششم بعد از اون دوبرابر شدن.`],
      spatial:[['شکل رو یک‌ربع دور به راست بچرخون. کدوم گزینه به دست میاد؟','لبهٔ بالایی می‌ره سمت راست.'],['شکل رو یک‌ربع دور به چپ بچرخون. کدوم گزینه به دست میاد؟','لبهٔ بالایی می‌ره سمت چپ؛ چرخش ساعت‌گرد جواب نیست.'],['اول شکل رو یک‌ربع دور به راست بچرخون، بعد چپ و راستش رو مثل آینه عوض کن. نتیجه چیه؟','بعد از چرخش، هر ردیف رو از سمت مخالف بخون؛ ترتیب ردیف‌ها عوض نمی‌شه.']],
      memory:[['همون ترتیب از چپ به راست کدومه؟',s=>'ترتیب درست: '+s+'.'],['اگه شکل اول و آخر رو حذف کنیم، چه ترتیبی می‌مونه؟',s=>'فقط شکل‌های وسط می‌مونن: '+s+'.'],['همون شکل‌ها رو از آخر به اول بچین. کدوم گزینه درسته؟',s=>'ترتیب معکوس: '+s+'.']],
      logic:[
        ['با کمک دو سطر اول، مقدار سطر سوم رو پیدا کن.',rtl,(a,b)=>`فرق سطر دوم و اول یک دایره‌ست، پس دایره ${f(b)} و مربع ${f(a)} امتیاز داره.`],
        ['اگر از مجموع این سه جفت شروع کنی، مجموع هر سه مقدار چقدره؟',(a,b,c)=>pairs(a,b,c).slice(0,3),(t)=>`هر حرف دو بار شمرده شده. جمع سه سطر رو نصف کن تا به ${f(t)} برسی.`]
      ],
      words:[
        ['«طرح» برای «ساختن» مثل «نقشه» برای چیه؟','مسیر پیدا کردن','رنگ کردن','اندازه گرفتن','فراموش کردن','نقشه راهنمای پیدا کردن مسیره، همون‌طور که طرح راهنمای ساختنه.'],
        ['همهٔ چاپگرها دستگاهن. بعضی دستگاه‌ها بی‌سیم‌ان. دربارهٔ بی‌سیم بودن چاپگرها چه می‌دونیم؟','از این اطلاعات معلوم نیست','همه بی‌سیم‌ان','هیچ‌کدوم بی‌سیم نیستن','حتماً یکی بی‌سیمه','گروه دستگاه‌های بی‌سیم ممکنه اصلاً چاپگر نداشته باشه.'],
        ['کدوم جمله دقیقاً هم‌معنی «همه قبول نشدن» است، به شرط اینکه منظور «نه همه» باشه؟','دست‌کم یکی قبول نشد','هیچ‌کس قبول نشد','فقط یک نفر قبول شد','بیشتر افراد قبول شدن','کافیه یک نفر قبول نشده باشه؛ تعداد بقیه معلوم نیست.'],
        ['اگر «نسخهٔ نهایی بعد از بازبینی میاد»، کدوم ترتیب حتماً درسته؟','بازبینی قبل از نسخهٔ نهایی','بازبینی قبل از پیش‌نویس','نسخهٔ نهایی هم‌زمان با بازبینی','پیش‌نویس بعد از نسخهٔ نهایی','فقط رابطهٔ بازبینی و نسخهٔ نهایی معلومه.'],
        ['کدوم جفت همون رابطهٔ «دماسنج و دما» رو داره؟','ترازو و وزن','چراغ و روشنایی','قفل و کلید','رادیو و صدا','دماسنج دما رو اندازه می‌گیره و ترازو وزن رو.'],
        ['«فقط اعضا وارد می‌شن.» از دیدن کسی داخل اتاق چه نتیجه‌ای می‌گیری؟','عضو است','همهٔ اعضا داخل‌اند','عضو نیست','حتماً مسئول اتاقه','عضو بودن شرط ورود است، نه اینکه همهٔ اعضا باید وارد بشن.'],
        ['اگر شایان قبل از سارا و سارا قبل از نیما رسید، کدوم جمله قطعیه؟','نیما بعد از شایان رسید','نیما اول رسید','سارا بعد از نیما رسید','شایان و نیما هم‌زمان رسیدن','ترتیب از شایان به سارا و بعد نیماست.'],
        ['«هیچ تصویر محوی تأیید نشد.» اگر تصویری تأیید شده، چی رو حتماً می‌دونی؟','محو نبوده','رنگی بوده','با دوربین حرفه‌ای گرفته شده','همهٔ تصویرهای واضح تأیید شدن','تأیید شدن یعنی محو نبوده، نه اینکه هر تصویر واضحی تأیید شده.'],
        ['هر کسی ثبت‌نام کنه، رسید می‌گیره. نگار رسید نگرفته. چه نتیجه‌ای از همین قاعده می‌گیری؟','نگار ثبت‌نام نکرده','نگار ثبت‌نام کرده','رسید رو پاک کرده','همه رسید نگرفتن','با فرض اینکه قاعده همیشه برقرار باشه، نبودن رسید یعنی ثبت‌نام نشده.'],
        ['کدوم جفت مثل «ویراستار و متن» است، یعنی اولی روی دومی کار می‌کنه؟','مرمت‌گر و بنا','کتاب و کتابخانه','عدسی و دوربین','مداد و پاک‌کن','مرمت‌گر روی بنا کار می‌کنه، مثل ویراستار روی متن.']
      ]
    },
    en:{
      categories:['Patterns','Spatial reasoning','Memory','Verbal reasoning','Number logic'],levels:['Warm-up','Challenge','Expert'],separator:', ',
      glyphs:['circle','triangle','square','diamond','flower','star','moon','plus'],remember:'Study the order of the symbols.',
      series:'Which number completes the sequence?',
      patterns:[(a,b,c)=>`The first jump is ${b}; each jump after that grows by ${c}.`,(a,b,c)=>`Split the sequence into odd and even positions. One strand rises by ${b}; the other rises by ${c}.`,(a,b)=>`Start at ${a} and add ${b} each step, then double the second, fourth and sixth terms.`],
      spatial:[['Turn the shape a quarter-turn clockwise. What do you get?','The top edge moves to the right.'],['Turn the shape a quarter-turn anticlockwise. What do you get?','The top edge moves to the left. A clockwise turn is a different result.'],['Turn the shape a quarter-turn clockwise, then mirror it left to right. What do you get?','After the turn, reverse each row. Keep the rows in the same order.']],
      memory:[['Which option matches the original order, left to right?',s=>'The original order was '+s+'.'],['Remove the first and last symbols. What stays in order?',s=>'The middle symbols were '+s+'.'],['Which option shows the original sequence backwards?',s=>'In reverse, the sequence is '+s+'.']],
      logic:[['Use the first two lines to solve the last one.',(a,b,c,d)=>[`▢ + ○ = ${a}`,`▢ + ○ + ○ = ${b}`,`${c} × ▢ + ${d} × ○ = ?`],(a,b)=>`Subtract the first line from the second. A circle is worth ${b}, and a square is worth ${a}.`],['What is the total of A, B and C?',(a,b,c)=>pairs(a,b,c).slice(0,3),t=>`Adding the three lines counts each letter twice. Halve the total to get ${t}.`]],
      words:[
        ['A blueprint helps you build. What does a map help you do?','Find a route','Mix a colour','Measure a weight','Record a sound','Both guide a task: a blueprint guides construction and a map guides navigation.'],
        ['All printers are devices. Some devices are wireless. What follows about the printers?','We cannot tell if any are wireless','All are wireless','None are wireless','At least one is wireless','The wireless devices could all be devices other than printers.'],
        ['Which statement means exactly “Not everyone passed”?','At least one person did not pass','Nobody passed','Exactly one person passed','Most people passed','One person failing is enough to make “not everyone passed” true.'],
        ['The final draft comes after the review. Which order is guaranteed?','Review, then final draft','Review, then first draft','Final draft, then review','Final draft, then first draft','Only the order of review and final draft is given.'],
        ['Which pair relates in the same way as “thermometer and temperature”?','Scale and weight','Lamp and light','Lock and key','Radio and sound','The first thing measures the second in both pairs.'],
        ['Only members may enter. Someone is inside. What can you conclude?','They are a member','All members are inside','They are not a member','They run the room','Membership is required to enter; not all members have to enter.'],
        ['Noor arrived before Lina, and Lina before Omar. What must be true?','Omar arrived after Noor','Omar arrived first','Lina arrived after Omar','Noor and Omar arrived together','The order is Noor, Lina, Omar.'],
        ['No blurred images were approved. An image was approved. What follows?','It was not blurred','It was in colour','It was taken on a professional camera','All sharp images were approved','Approval rules out blur; it tells you nothing else about the image.'],
        ['Anyone who registers gets a receipt. Nia did not get one. What follows from the rule?','Nia did not register','Nia registered','Nia deleted it','Nobody got a receipt','If the rule always holds, no receipt means no registration.'],
        ['Which pair matches “editor and manuscript”: the first works on the second?','Restorer and painting','Book and library','Lens and camera','Pencil and eraser','A restorer works on a painting, just as an editor works on a manuscript.']
      ]
    },
    ar:{
      categories:['الأنماط','التصوّر المكاني','الذاكرة','الاستدلال اللفظي','المنطق العددي'],levels:['إحماء','تحدٍّ','متقدّم'],separator:'، ',
      glyphs:['دائرة','مثلث','مربع','مُعيّن','زهرة','نجمة','قمر','علامة زائد'],remember:'تأمّل ترتيب الأشكال واحفظه.',
      series:'ما العدد الذي يكمل المتتالية؟',
      patterns:[(a,b,c)=>`الفرق الأول ${f(b)}، وبعد ذلك يزداد كل فرق بمقدار ${f(c)}.`,(a,b,c)=>`افصل المواضع الفردية عن الزوجية. تزيد متتالية بمقدار ${f(b)} والأخرى بمقدار ${f(c)}.`,(a,b)=>`ابدأ من ${f(a)} وأضف ${f(b)} في كل خطوة، ثم ضاعف قيم المواضع الثاني والرابع والسادس.`],
      spatial:[['أدر الشكل ربع دورة مع عقارب الساعة. ما النتيجة؟','تنتقل الحافة العلوية إلى اليمين.'],['أدر الشكل ربع دورة عكس عقارب الساعة. ما النتيجة؟','تنتقل الحافة العلوية إلى اليسار، لا إلى اليمين.'],['أدر الشكل ربع دورة مع عقارب الساعة، ثم اعكس يمينه ويساره كالمرآة. ما النتيجة؟','بعد الدوران اعكس ترتيب الخانات في كل صف من دون تغيير ترتيب الصفوف.']],
      memory:[['أي خيار يعرض الترتيب نفسه من اليسار إلى اليمين؟',s=>'الترتيب الأصلي: '+s+'.'],['احذف الشكل الأول والأخير. ما الترتيب المتبقّي؟',s=>'الأشكال الوسطى بالترتيب: '+s+'.'],['أي خيار يعرض الأشكال بالترتيب المعاكس؟',s=>'الترتيب المعاكس: '+s+'.']],
      logic:[['استعن بالسطرين الأولين لحساب قيمة السطر الأخير.',rtl,(a,b)=>`الفرق بين السطرين دائرة واحدة. قيمة الدائرة ${f(b)} وقيمة المربع ${f(a)}.`],['ما مجموع قيم الحروف الثلاثة؟',(a,b,c)=>pairs(a,b,c,'؟').slice(0,3),t=>`عند جمع السطور الثلاثة تُحتسب قيمة كل حرف مرتين. اقسم المجموع على اثنين لتحصل على ${f(t)}.`]],
      words:[
        ['يساعدك المخطّط الهندسي على البناء. فيمَ تساعدك الخريطة؟','العثور على الطريق','مزج الألوان','قياس الوزن','تسجيل الصوت','كلاهما دليل لمهمة: المخطّط للبناء والخريطة للاهتداء إلى الطريق.'],
        ['كل الطابعات أجهزة، وبعض الأجهزة لاسلكية. ماذا نعرف عن الطابعات؟','لا نعرف إن كانت أيٌّ منها لاسلكية','كلها لاسلكية','لا واحدة منها لاسلكية','واحدة منها على الأقل لاسلكية','قد تكون كل الأجهزة اللاسلكية من غير الطابعات.'],
        ['أي عبارة تعني بالضبط «لم ينجح الجميع»؟','لم ينجح شخص واحد على الأقل','لم ينجح أحد','نجح شخص واحد فقط','نجح معظم الناس','عدم نجاح شخص واحد يكفي كي لا يكون الجميع قد نجحوا.'],
        ['تأتي النسخة النهائية بعد المراجعة. أي ترتيب مؤكّد؟','المراجعة ثم النسخة النهائية','المراجعة ثم المسوّدة الأولى','النسخة النهائية ثم المراجعة','النسخة النهائية ثم المسوّدة الأولى','المعطى الوحيد هو ترتيب المراجعة والنسخة النهائية.'],
        ['أي زوج يشبه العلاقة بين مقياس الحرارة ودرجة الحرارة؟','الميزان والوزن','المصباح والضوء','القفل والمفتاح','المذياع والصوت','الأداة الأولى تقيس الشيء الثاني في الحالتين.'],
        ['لا يدخل الغرفة إلا الأعضاء. رأيت شخصاً في الداخل. ما الاستنتاج؟','هذا الشخص عضو','جميع الأعضاء في الداخل','هذا الشخص ليس عضواً','هذا الشخص مسؤول الغرفة','العضوية شرط للدخول، لكن ليس مطلوباً أن يدخل كل عضو.'],
        ['وصلت نور قبل لينا، ووصلت لينا قبل عمر. ماذا نعرف يقيناً؟','وصل عمر بعد نور','وصل عمر أولاً','وصلت لينا بعد عمر','وصلت نور وعمر معاً','الترتيب هو نور ثم لينا ثم عمر.'],
        ['لم تُعتمد أي صورة مشوّشة. إذا اعتُمدت صورة، فماذا تعرف عنها؟','لم تكن مشوّشة','كانت ملوّنة','التُقطت بكاميرا احترافية','اعتُمدت كل الصور الواضحة','الاعتماد يستبعد التشويش فقط، ولا يثبت الصفات الأخرى.'],
        ['كل من يسجّل يحصل على إيصال. لم تحصل ندى على إيصال. ماذا تستنتج؟','لم تسجّل ندى','سجّلت ندى','حذفت ندى الإيصال','لم يحصل أحد على إيصال','ما دامت القاعدة تنطبق دائماً، فغياب الإيصال يعني أن التسجيل لم يحدث.'],
        ['أي زوج يشبه علاقة المحرّر بالنص، حيث يعمل الأول على الثاني؟','المرمِّم واللوحة','الكتاب والمكتبة','العدسة والكاميرا','القلم والممحاة','يعمل المرمِّم على اللوحة كما يعمل المحرّر على النص.']
      ]
    }
  };
  root.SparkCopy=copies[lang]??copies.en;
})(globalThis);
