import { Cover, Trace, ProjectEntry } from "./Artwork";
import { EditorialText } from "./EditorialText";
import type { CSSProperties } from "react";
import data from "../data/copy.json";
import { intakeEndpoint } from "../scripts/intake.js";
import {
  languages,
  displayNumber,
  assetHref,
  translator,
  pageHref,
  type Locale,
  type PageKey,
} from "../i18n";

export function StudioContent({
  language,
  page,
}: {
  language: Locale;
  page: Exclude<PageKey, "work">;
}) {
  const intake = intakeEndpoint(import.meta.env.PUBLIC_JIGSAW_INTAKE_URL);
  const i = languages[language].index;
  const tr = translator(language);
  const num = (value: string | number) => displayNumber(value, language);
  const url = (p: PageKey) => pageHref(language, p);
  const go = (p: PageKey, text: string, style = "button", suffix = "") => (
    <a className={style} href={url(p) + suffix}>
      {text}
    </a>
  );
  const intro = (title: string, body?: string) => (
    <div className="intro">
      <h1>{title}</h1>
      {body && <p><EditorialText language={language} text={body}/></p>}
    </div>
  );
  return (
    <>
      {page === "home" && (
        <>
          <section className="hero">
            <div className="wrap hero-grid">
              <a
                className="poster"
                href={url("work") + "#cover"}
                aria-label={tr(
                  "ورود به پروژهٔ جلد جیگزا",
                  "Explore the JIGSAW cover project",
                  "اكتشفوا مشروع غلاف جيغسو",
                )}
              >
                <Trace />
                <Cover language={language} />
              </a>
              <div className="hero-copy">
                {language !== "en" && (
                  <span className="brand-motto" lang="en" dir="ltr">
                    Can we help you?
                  </span>
                )}
                <h1>
                  {tr("می‌تونیم", "Can we", "كيف نقدر")}{" "}
                  <em>{tr("بهتون کمک کنیم؟", "help you?", "نساعدكم؟")}</em>
                </h1>
                <p>
                  <EditorialText language={language} text={tr(
                    "شما بهتر از هر کسی ریزه‌کاری‌های کارتون رو می‌شناسید. ما کمک می‌کنیم مشتری‌تون هم اون‌ها رو ببینه؛ از یه عکس که جزئیات محصول رو نشون می‌ده تا یه سایت که انتخاب رو راحت‌تر می‌کنه.",
                    "You know what makes your work special. We help your customers see it, from a photo that catches the little details to a website that makes choosing easier.",
                    "أنتم أدرى بالتفاصيل اللي تميّز شغلكم. وإحنا نساعد جمهوركم يشوفها، من صورة تبرز تفاصيل المنتج إلى موقع يسهّل عليهم الاختيار.",
                  )}/>
                </p>
                <div className="actions">
                  {go(
                    "contact",
                    tr(
                      "بیاید درباره پروژه‌م گپ بزنیم",
                      "Let’s talk about my project",
                      "خلّونا نتكلم عن مشروعي",
                    ),
                  )}
                  {go(
                    "services",
                    tr(
                      "خدمات جیگزا",
                      "Explore our services",
                      "اكتشفوا خدماتنا",
                    ),
                    "textlink",
                  )}
                </div>
              </div>
            </div>
          </section>
          <ProjectEntry language={language} />
          <section className="wrap block split">
            <h2>
              {tr(
                "از کجا شروع کنیم؟",
                "Where should we start?",
                "من أين نبدأ؟",
              )}
            </h2>
            <div className="rows">
              {[
                {
                  id: "identity",
                  title: tr(
                    "می‌خوام برندم هویت مشخص‌تری داشته باشه",
                    "I want a stronger brand identity",
                    "أبي هوية أوضح لعلامتي",
                  ),
                  body: tr(
                    "جایگاه، لحن و هویت بصری برند",
                    "Positioning, voice and visual identity",
                    "مكانة العلامة ونبرتها وهويتها البصرية",
                  ),
                },
                {
                  id: "film",
                  title: tr(
                    "می‌خوام محصول یا خدمتم بهتر دیده بشه",
                    "I want people to see what we do best",
                    "أبي الناس تعرف قيمة اللي نقدّمه",
                  ),
                  body: tr(
                    "روایت، عکاسی، فیلم و کمپین",
                    "Storytelling, photography, film and campaigns",
                    "السرد والتصوير والأفلام والحملات",
                  ),
                },
                {
                  id: "web",
                  title: tr(
                    "می‌خوام سایتم برای مشتری راحت‌تر باشه",
                    "I want a website that’s easier to use",
                    "أبي موقع يسهّل تجربة عملائي",
                  ),
                  body: tr(
                    "از اولین سؤال تا ثبت درخواست",
                    "From the first question to an enquiry",
                    "من السؤال الأول إلى تقديم الطلب",
                  ),
                },
              ].map((choice) => (
                <a
                  key={choice.id}
                  className="choice"
                  href={url("services") + "#" + choice.id}
                >
                  <div>
                    <h3>{choice.title}</h3>
                    <p><EditorialText language={language} text={choice.body}/></p>
                  </div>
                  <span className="plus" aria-hidden="true">
                    +
                  </span>
                </a>
              ))}
              {go(
                "services",
                tr("همهٔ خدمات", "All services", "كل الخدمات"),
                "textlink endlink",
              )}
            </div>
          </section>
          <section className="ink">
            <div className="wrap block">
              <h2>
                {tr(
                  "هر کسب‌وکاری دنیای خودشو داره",
                  "Every business has its own story",
                  "لكل مجال تفاصيله",
                )}
              </h2>
              <div className="industries">
                {data.industries.map((a, j) => (
                  <article key={j}>
                    <div className={"shape shape" + j} aria-hidden="true" />
                    <h3>{a[i][0]}</h3>
                    <p><EditorialText language={language} text={a[i][1]}/></p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
      {page === "about" && (
        <div className="wrap inner">
          {intro(data.about[0].title[i], data.about[0].body[i])}
          <div className="story">
            {data.about.slice(1).map((a) => (
              <section className="storyrow" key={a.title[1]}>
                <h2>{a.title[i]}</h2>
                <p><EditorialText language={language} text={a.body[i]}/></p>
              </section>
            ))}
            <p>
              <EditorialText language={language} text={tr(
                "با کسب‌وکارهای ایران، عمان و امارات همکاری می‌کنیم.",
                "We work with businesses in Iran, Oman and the UAE.",
                "نعمل مع شركات في إيران وعُمان والإمارات.",
              )}/>
            </p>
            {go(
              "process",
              tr("ببینید چطور کنار هم کار می‌کنیم", "See how we work together", "شوفوا كيف نشتغل مع بعض"),
            )}
          </div>
        </div>
      )}
      {page === "services" && (
        <div className="wrap inner">
          {intro(
            tr(
              "پروژه‌تون به چی نیاز داره؟",
              "What can we make together?",
              "إيش يحتاج مشروعكم؟",
            ),
            data.serviceIntro[i],
          )}
          <div className="service-list">
            {data.services.map((s, serviceIndex) => (
              <details key={s.id} id={s.id}>
                <summary id={"service-" + serviceIndex}>
                  <h2>{s.title[i]}</h2>
                  <span className="plus" aria-hidden="true">
                    +
                  </span>
                </summary>
                <div className="expanded">
                  <p><EditorialText language={language} text={s.body[i]}/></p>
                  {go(
                    "contact",
                    tr(
                      "درباره‌ش گپ بزنیم",
                      "Let’s talk about it",
                      "خلّونا نتكلم عنها",
                    ),
                    "textlink",
                    "?interest=" + s.id,
                  )}
                </div>
              </details>
            ))}
          </div>
        </div>
      )}
      {page === "process" && (
        <div className="wrap inner">
          {intro(
            tr(
              "از اولین گپ تا تحویل پروژه",
              "From our first chat to the finished work",
              "من أول لقاء إلى تسليم المشروع",
            ),
            data.processIntro[i],
          )}
          <ol className="steps localized-steps" role="list">
            {data.process.map((s, n) => (
              <li key={s[1][0]}>
                <span className="process-index" dir="ltr" aria-hidden="true">{num(n + 1)}.</span>
                <h2>{s[i][0]}</h2>
                <p><EditorialText language={language} text={s[i][1]}/></p>
              </li>
            ))}
          </ol>
          <h2 className="faqtitle">
            {tr("شاید این سؤال‌ها رو هم داشته باشید", "A few things you might be wondering", "أسئلة يمكن تكون في بالكم")}
          </h2>
          <div className="service-list">
            {data.faq.map((s) => (
              <details key={s[0][1]}>
                <summary>
                  <h3>{s[0][i]}</h3>
                  <span className="plus" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="expanded"><EditorialText language={language} text={s[1][i]}/></p>
              </details>
            ))}
          </div>
        </div>
      )}
      {page === "contact" && (
        <div className="connection-page" data-connection>
          <section className="connection-stage" aria-label={tr("شروع گفت‌وگو","Start a conversation","ابدأوا الحوار")}>
            <div className="wrap connection-stage-inner">
              <div className="connection-scene">
                <div className="connection-photo-motion">
                  <figure className="connection-photo" aria-hidden="true">
                    <span className="connection-photo-placeholder" aria-hidden="true"/>
                  </figure>
                </div>
                <div className="connection-card-motion">
                  <div className="connection-card" dir={languages[language].direction}>
                    <p className="connection-kicker"><i aria-hidden="true"/>{tr("بیاید با هم آشنا بشیم","Let’s get to know each other","خلّونا نتعارف")}</p>
                    <h1 lang={language} dir={languages[language].direction}><span>{tr("می‌تونیم","Can we","كيف نقدر")}</span><span>{tr("بهتون کمک کنیم؟","help you?","نساعدكم؟")}</span></h1>
                    <p className="connection-card-copy"><EditorialText language={language} text={tr("سه تا سؤال کوتاه، برای شروع یه آشنایی خوب. از ایده‌هاتون برامون بگید.","Three quick questions to break the ice. Tell us what’s on your mind.","ثلاثة أسئلة بسيطة نتعرّف فيها عليكم. شاركونا أفكاركم.")}/></p>
                    <a className="connection-primary" href="#contact-form" data-open-quiz="">{tr("بیاید گپ بزنیم","Let’s talk","خلّونا نتكلم")} <span aria-hidden="true">↗</span></a>
                  </div>
                </div>
              </div>
              <div className="connection-word-wrap">
                <div className="connection-word" dir="ltr" aria-label="JIGSAW" role="img">
                  {"JIGSAW".split("").map((letter,n)=><span key={n} aria-hidden="true" style={{"--letter":n} as CSSProperties}>{letter}</span>)}
                </div>
              </div>
            </div>
          </section>
          <section className="wrap connection-paths" aria-labelledby="connection-paths-title">
            <div className="connection-section-heading" data-contact-reveal>
              <small><bdi className="locale-number">{num("01")}</bdi> / {tr("راه‌های ارتباطی","Get in touch","خلّونا على تواصل")}</small>
              <h2 id="connection-paths-title" data-section-heading-reveal><span>{tr("چطوری با هم در ارتباط باشیم؟","How do you like to connect?","كيف تحبّون نتواصل؟")}</span></h2>
              <p><EditorialText language={language} text={tr("هر جوری که راحت‌ترید، با ما در ارتباط باشید.","Whatever works for you, we’re all ears.","اختاروا الطريقة اللي تناسبكم.")}/></p>
            </div>
            <div className="connection-grid">
              {[
                {id:"project",title:tr("شروع یک پروژه","Start a project","ابدأ مشروعاً"),text:tr("یه ایده توی ذهنتونه؟ برامون بگید.","Got an idea? We’d love to hear it.","عندكم فكرة؟ نحب نسمعها."),href:"#contact-form"},
                {id:"phone",title:tr("تماس تلفنی","Call us","اتصلوا بنا"),text:tr("اگه حرف زدن راحت‌تره، تلفنی گپ می‌زنیم.","Prefer a chat? Give us a call.","تفضّلون المكالمة؟ يسعدنا نسمع صوتكم."),href:null},
                {id:"whatsapp",title:"WhatsApp",text:tr("یه پیام کوتاه کافیه.","Drop us a quick message.","رسالة بسيطة تكفي."),href:null},
                {id:"email",title:tr("ارسال ایمیل","Email us","راسلونا"),text:tr("هر چیزی که دوست دارید باهامون به اشتراک بذارید.","Send us a note, an intro or a file.","عندكم ملف أو فكرة؟ راسلونا."),href:null},
                {id:"team",title:tr("همکاری با تیم جیگزا","Join our team","انضموا إلى فريقنا"),text:tr("جای آدم‌های خلاق کنار ما خالیه.","Creative minds are always welcome.","نحب نتعرّف على المبدعين."),href:"#contact-form"},
                {id:"partner",title:tr("پیشنهاد شراکت","Become a partner","اقترحوا شراكة"),text:tr("ببینیم چه چیز جالبی می‌تونیم با هم بسازیم.","Let’s build something great together.","خلّونا نشوف إيش نقدر ننجز مع بعض."),href:"#contact-form"}
              ].map((item,n)=>{
                const inside=<><span className="connection-route-index locale-number" dir="ltr">{num(String(n + 1).padStart(2,"0"))}</span><span className={"connection-route-art route-"+item.id} aria-hidden="true"><i/><b/></span><div data-box-text-reveal data-box-beat={n%2}><h3 data-box-line="title" lang={item.id==="whatsapp"?"en":language} dir={item.id==="whatsapp"?"ltr":undefined}><span>{item.title}</span></h3><p data-box-line="lead"><span><EditorialText language={language} text={item.text}/></span></p></div><span className="connection-route-tail">{item.href?"↗":tr("به‌زودی","Coming soon","قريباً")}</span></>;
                const className="connection-route connection-route-"+item.id;
                return item.href?<a key={item.id} className={className} href={item.href} data-open-quiz={item.id==="partner"?"partnership":item.id==="team"?"careers":""} data-contact-reveal>{inside}</a>:<div key={item.id} className={className+" is-pending"} data-contact-reveal>{inside}</div>;
              })}
            </div>
          </section>
          <section className="wrap inner contact connection-form" id="contact-form" aria-labelledby="connection-form-title">
            <div className="connection-section-heading" data-contact-reveal>
              <small><bdi className="locale-number">{num("02")}</bdi> / {tr("شرح پروژه","Project brief","ملخص المشروع")}</small>
              <h2 id="connection-form-title" data-section-heading-reveal><span>{tr("از ایده‌تون بگید.","Tell us your story.","حدّثونا عن فكرتكم.")}</span></h2>
              <p><EditorialText language={language} text={tr("لازم نیست همه‌چیز از قبل مشخص باشه. از همون جایی که هستید شروع کنیم.","You don’t need to have it all figured out. Let’s start where you are.","مو لازم تكون كل التفاصيل جاهزة. نبدأ من الفكرة اللي عندكم.")}/></p>
            </div>
            <div className="connection-brief-card" data-contact-reveal data-box-text-reveal>
              <span className="connection-brief-number locale-number" dir="ltr">{num("01 — 03")}</span>
              <h3 data-box-line="title"><span>{tr("سه قدم تا آشنایی.","Three steps to break the ice.","ثلاث خطوات ونتعارف.")}</span></h3>
              <p data-box-line="lead"><span><EditorialText language={language} text={tr("اول ببینیم چه کمکی ازمون برمیاد، بعد بیشتر با هم آشنا بشیم.","Tell us what you need, a bit about yourself and what you have in mind.","قولوا لنا كيف نقدر نساعدكم، وعرّفونا عليكم وعلى فكرتكم.")}/></span></p>
              <a className="connection-primary" href="#contact-form" data-open-quiz="">{tr("بزن بریم!","Let’s get started!","يلا نبدأ!")} <span aria-hidden="true">↗</span></a>
              <p className="connection-brief-note"><EditorialText language={language} text={intake?tr("با تکمیل فرم و انتخاب ارسال، اطلاعات برای بررسی به جیگزا فرستاده می‌شود.","Submit the form to send your details to JIGSAW for review.","عند إرسال النموذج تصل بياناتكم إلى جيغسو للمراجعة."):tr("ثبت آنلاین هنوز فعال نیست. می‌توانید شرح پروژه را روی دستگاه خود ذخیره کنید؛ چیزی برای جیگزا ارسال نمی‌شود.","Online submission is not available yet. Save a brief on your device; nothing is sent to JIGSAW.","الإرسال الإلكتروني غير متاح بعد. احفظوا الملخص على جهازكم؛ لا يُرسل شيء إلى جيغسو.")}/></p>
              <noscript>{tr("برای باز کردن پرسش‌نامه، جاوااسکریپت را فعال کنید.","Enable JavaScript to open the questionnaire.","فعّلوا جافاسكريبت لفتح الاستبيان.")}</noscript>
            </div>
          </section>
          <dialog className="connection-quiz" id="connection-quiz" data-intake={intake||undefined} data-intake-error={tr("دریافت درخواست تأیید نشد. دوباره تلاش کنید یا فایل را دانلود کنید؛ ارسال مجدد همان شناسه را نگه می‌دارد.","Receipt not confirmed. Try again or download your brief; retries keep the same request ID.","لم يتأكد استلام الطلب. حاولوا مجدداً أو نزّلوا الملخص؛ تحتفظ المحاولات بنفس معرّف الطلب.")} data-intake-success={tr("درخواست شما برای بررسی دریافت شد.","Your request was received for review.","تم استلام طلبكم للمراجعة.")} aria-labelledby="quiz-heading-1" data-preview-note={tr("شرح پروژه آماده دانلود شد؛ هیچ اطلاعاتی ارسال نشده.","Your brief is ready to download. Nothing has been sent.","الملخص جاهز للتنزيل. لم تُرسل أي بيانات.")} data-reference-required={tr("لینک باید با http یا https شروع شود.","Enter a link starting with http or https.","أدخلوا رابطاً يبدأ بـ http أو https.")} data-contact-required={tr("حداقل یک ایمیل یا شماره تماس معتبر وارد کنید.","Enter at least one valid email or phone number.","أدخلوا بريداً إلكترونياً أو رقم هاتف صالحاً.")} data-topic-required={tr("حداقل یک گزینه انتخاب کنید.","Choose at least one option.","اختاروا خياراً واحداً على الأقل.")}>
            <div className="quiz-scenery" aria-hidden="true">
              <svg viewBox="0 0 160 160" className="quiz-piece quiz-piece-a"><path fill="#F5BD13" d="M0 0H58C48 35 95 35 85 0H160V65C125 55 125 105 160 95V160H0Z"/></svg>
              <svg viewBox="0 0 160 160" className="quiz-piece quiz-piece-b"><path fill="#22221F" d="M0 0H160V160H95C105 125 55 125 65 160H0V95C35 105 35 55 0 65Z"/></svg>
              <img className="quiz-side-art" src={assetHref("media/jigsaw-600.webp")} alt="" width="600" height="800" loading="lazy"/>
              <span className="quiz-red-square"/>
            </div>
            <div className="quiz-shell">
              <div className="quiz-top">
                <span className="quiz-brand" dir="ltr">JIGSAW<span>.</span></span>
                <button type="button" className="quiz-close" data-quiz-close aria-label={tr("بستن پرسش‌نامه","Close questionnaire","إغلاق الاستبيان")}>×</button>
                <span className="quiz-counter locale-number" dir="ltr" aria-live="polite">{num("01 / 03")}</span>
              </div>
              <div className="quiz-progress" aria-hidden="true"><i/><i/><i/></div>
              <form id="connection-quiz-form" method="post" noValidate>
                <section className="quiz-step" data-quiz-step="1">
                  <p className="quiz-step-number locale-number" dir="ltr">{num("01.")}</p>
                  <h2 id="quiz-heading-1" tabIndex={-1}>{tr("چطور می‌تونیم کمکتون کنیم؟","What can we help you with?","كيف نقدر نساعدكم؟")}</h2>
                  <p className="quiz-intro"><EditorialText language={language} text={tr("هر چندتا گزینه که به کارتون میاد انتخاب کنید.","Pick as many as you like.","اختاروا كل اللي يناسبكم.")}/></p>
                  <div className="quiz-options">
                    {[...data.services.map((service,n)=>({id:service.id,title:service.title[i],legacy:String(n)})),{id:"partnership",title:tr("پیشنهاد شراکت تجاری","Business partnership","اقتراح شراكة"),legacy:""},{id:"careers",title:tr("همکاری با تیم جیگزا","Join the JIGSAW team","انضموا إلى فريق جيغسو"),legacy:""},{id:"samples",title:tr("دیدن نمونه‌کار مرتبط","Request relevant work","طلب أعمال مشابهة"),legacy:"related"},{id:"unsure",title:tr("هنوز نمی‌دونم از کجا شروع کنم!","I’m not sure where to start!","ما أعرف من وين أبدأ!"),legacy:""},{id:"hello",title:tr("فقط اومدم سلام کنم!","Just here to say hi!","بس حبيت أسلّم!"),legacy:""}].map(item=><label className="quiz-option" key={item.id}><input type="checkbox" name="topics" value={item.id} data-legacy-service={item.legacy}/><span>{item.title}</span></label>)}
                  </div>
                  <div className="quiz-actions"><button type="button" className="quiz-next" data-quiz-next>{tr("مرحله بعد","Next step","الخطوة التالية")} <span aria-hidden="true">↗</span></button></div>
                </section>
                <section className="quiz-step" data-quiz-step="2" hidden>
                  <p className="quiz-step-number locale-number" dir="ltr">{num("02.")}</p>
                  <h2 id="quiz-heading-2" tabIndex={-1}>{tr("یکم بیشتر با هم آشنا بشیم.","Let’s get to know you.","خلّونا نتعرّف عليكم أكثر.")}</h2>
                  <p className="quiz-intro"><EditorialText language={language} text={tr("اسم‌تون و یه راه برای ارتباط باهاتون کافیه.","A name and a way to reach you are all we need.","اسمكم وطريقة نتواصل فيها معكم، وهذا يكفي.")}/></p>
                  <div className="quiz-fields">
                    <label>{tr("نام","First name","الاسم")}<input name="firstName" autoComplete="given-name" required maxLength={100}/></label>
                    <label>{tr("نام خانوادگی","Last name","اسم العائلة")}<input name="lastName" autoComplete="family-name" required maxLength={100}/></label>
                    <label>{tr("نام مجموعه (اختیاری)","Business name (optional)","اسم الشركة (اختياري)")}<input name="business" autoComplete="organization" maxLength={150}/></label>
                    <label>{tr("ایمیل","Email","البريد الإلكتروني")}<input name="email" type="email" autoComplete="email" dir="ltr" placeholder="name@example.com" maxLength={254}/></label>
                    <label className="quiz-wide">{tr("شماره تماس با کد کشور","Phone number with country code","رقم الهاتف مع رمز الدولة")}<span className="quiz-phone" dir="ltr"><select name="country" aria-label={tr("کد کشور","Country code","رمز الدولة")}><option value="">{tr("کد کشور","Country code","رمز الدولة")}</option><option value="+98">{tr("ایران","IR","إيران")} {num("+98")}</option><option value="+968">{tr("عمان","OM","عُمان")} {num("+968")}</option><option value="+971">{tr("امارات","AE","الإمارات")} {num("+971")}</option><option value="other">{tr("سایر (شماره کامل)","Other (full number)","أخرى (الرقم الكامل)")}</option></select><input name="phone" type="tel" autoComplete="tel" placeholder="+..." maxLength={32}/></span></label>
                  </div>
                  <div className="quiz-actions"><button type="button" className="quiz-back" data-quiz-back>{tr("مرحله قبل","Previous","السابق")}</button><button type="button" className="quiz-next" data-quiz-next>{tr("مرحله آخر","Final step","الخطوة الأخيرة")} <span aria-hidden="true">↗</span></button></div>
                </section>
                <section className="quiz-step" data-quiz-step="3" hidden>
                  <p className="quiz-step-number locale-number" dir="ltr">{num("03.")}</p>
                  <h2 id="quiz-heading-3" tabIndex={-1}>{tr("چیز دیگه‌ای هست که بخواید بگید؟","Anything else on your mind?","في شي ثاني حابين تقولونه؟")}</h2>
                  <p className="quiz-intro"><EditorialText language={language} text={tr("از ایده‌هاتون برامون بگید؛ چند خط هم کافیه.","A few lines about your idea would be lovely.","شاركونا فكرتكم، حتى لو بكلمتين.")}/></p>
                  <div className="quiz-fields">
                    <label className="quiz-wide">{tr("پیام شما (اختیاری)","Your message (optional)","رسالتكم (اختياري)")}<textarea name="brief" rows={4} maxLength={5000} placeholder={tr("خب، از کجا شروع کنیم؟","So, where do we start?","من وين نبدأ؟")}/></label>
                    <label className="quiz-wide">{tr("لینک نمونه‌کار یا رفرنس (اختیاری)","Portfolio or reference link (optional)","رابط الأعمال أو المرجع (اختياري)")}<input name="reference" type="url" dir="ltr" placeholder="https://" maxLength={2048}/></label>
                  </div>
                  <p className="quiz-preview-note"><EditorialText language={language} text={intake?tr("با انتخاب ارسال، اطلاعات تماس و شرح پروژه برای بررسی به جیگزا فرستاده می‌شود. اطلاعات حساس، پزشکی یا رمز عبور وارد نکنید.","By submitting, you send these contact details and your brief to JIGSAW for review. Do not include sensitive, medical or password information.","عند الإرسال تُرسل بيانات التواصل والملخص إلى جيغسو للمراجعة. لا تدرجوا بيانات حساسة أو طبية أو كلمات مرور."):tr("نسخه آزمایشی: این اطلاعات فقط روی دستگاه شما به فایل تبدیل می‌شن؛ به جیگزا ارسال نمی‌شن.","Preview mode: your answers are converted into a file on your device and are not sent to JIGSAW.","نسخة تجريبية: تتحول الإجابات إلى ملف على جهازكم ولا تُرسل إلى جيغسو.")}/></p>
                  <div className="quiz-actions"><button type="button" className="quiz-back" data-quiz-back>{tr("مرحله قبل","Previous","السابق")}</button><button type="submit" className="quiz-next" data-intake-submit>{intake?tr("ارسال برای بررسی","Send for review","إرسال للمراجعة"):tr("دانلود شرح پروژه","Download my brief","تنزيل ملخّص المشروع")} <span aria-hidden="true">{intake?"↗":"↓"}</span></button>{intake&&<button type="button" className="quiz-back" data-intake-download>{tr("فقط دانلود فایل","Download only","تنزيل فقط")}</button>}</div>
                </section>
                <p className="quiz-error" role="alert" hidden/>
              </form>
              <section className="quiz-success" hidden>
                <svg viewBox="0 0 160 100" aria-hidden="true" className="quiz-connected"><path fill="#F5BD13" d="M0 10H80V33C108 24 108 66 80 57V90H0Z"/><path fill="#22221F" d="M80 10H160V90H80V57C108 66 108 24 80 33Z"/></svg>
                <h2 tabIndex={-1}>{tr("یه قطعه دیگه آماده شد!","One more piece in place!","قطعة جديدة في مكانها!")}</h2>
                <p data-intake-result><EditorialText language={language} text={tr("شرح پروژه آماده دانلود شده. هنوز پیامی ارسال نشده.","Your brief is ready to download. Nothing has been sent.","ملخصكم جاهز للتنزيل. لم تُرسل أي رسالة.")}/></p>
                <div className="quiz-actions"><button type="button" className="quiz-back" data-quiz-edit>{tr("ویرایش پاسخ‌ها","Edit answers","تعديل الإجابات")}</button><button type="button" className="quiz-next" data-quiz-close>{tr("بازگشت به صفحه تماس","Back to contact","العودة إلى التواصل")}</button></div>
              </section>
            </div>
          </dialog>
        </div>
      )}
    </>
  );
}
