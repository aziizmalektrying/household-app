/* =============================================================================
   Household Calendar — real production app (Supabase auth + database)
   Phase 1: auth, family create/join, Calendar, My Tasks, private Evaluation,
   Settings (language + sign out). Carts / trips / warranties / themes / child
   & wall modes are ported next — this file is written to make that easy:
   same T{} dictionary shape and icon set as the demo, one `render()` entrypoint.
   ========================================================================== */

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ---------- icons (same set as the design-approved demo) -------------------
const IP = {"home":"<path d=\"M3 10.5 12 3l9 7.5\"/><path d=\"M5 9.5V20h14V9.5\"/><path d=\"M10 20v-5h4v5\"/>","cart":"<circle cx=\"9\" cy=\"20\" r=\"1.3\"/><circle cx=\"18\" cy=\"20\" r=\"1.3\"/><path d=\"M2.5 3.5h3l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.1l1.4-6.3H6.4\"/>","cal":"<rect x=\"3\" y=\"4.5\" width=\"18\" height=\"16\" rx=\"2.5\"/><path d=\"M3 9.5h18M8 2.5v4M16 2.5v4\"/>","plane":"<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z\"/>","tent":"<path d=\"M2.5 20h19M4 20 12 5l8 15M12 5v15M9.5 20 12 14.5 14.5 20\"/>","globe":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z\"/>","link":"<path d=\"M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1\"/>","eval":"<rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2.5\"/><path d=\"M9 4V2.8h6V4M9 12.5l2.2 2.2L15.5 10\"/>","set":"<path d=\"M4 7h9M17 7h3M4 17h3M11 17h9\"/><circle cx=\"15\" cy=\"7\" r=\"2.2\"/><circle cx=\"9\" cy=\"17\" r=\"2.2\"/>","bell":"<path d=\"M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15z\"/><path d=\"M10 20.5a2 2 0 0 0 4 0\"/>","lock":"<rect x=\"5\" y=\"10.5\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 10.5V8a4 4 0 0 1 8 0v2.5\"/>","users":"<circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3 20c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2\"/><path d=\"M15.5 4.8a3.2 3.2 0 0 1 0 6.4M17.5 14.9c1.8.7 3 2.4 3.5 5.1\"/>","repeat":"<path d=\"M4 11V9a3 3 0 0 1 3-3h12l-3-3M20 13v2a3 3 0 0 1-3 3H5l3 3\"/>","check":"<path d=\"M5 12.5l4.5 4.5L19 7.5\"/>","checkc":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8 12.5l2.8 2.8L16.5 9\"/>","circle":"<circle cx=\"12\" cy=\"12\" r=\"9\"/>","clock":"<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 7.5V12l3 2\"/>","plus":"<path d=\"M12 5v14M5 12h14\"/>","trash":"<path d=\"M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v5M14 11v5\"/>","swap":"<path d=\"M4 8h15l-3-3M20 16H5l3 3\"/>","key":"<circle cx=\"8\" cy=\"15\" r=\"4\"/><path d=\"M11 12l8-8M16 7l2.5 2.5M18.5 4.5 21 7\"/>","x":"<path d=\"M6 6l12 12M18 6 6 18\"/>","cp":"<path d=\"M15 6l-6 6 6 6\"/>","cn":"<path d=\"M9 6l6 6-6 6\"/>"};
function icn(n,z){return `<svg class="i i-${n}" width="${z||18}" height="${z||18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IP[n]||""}</svg>`}
const LOGO = '<svg class="logo" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2.5 3.5 11v16.5a2 2 0 0 0 2 2h21a2 2 0 0 0 2-2V11z" fill="var(--pr)"/><g fill="var(--prt)"><rect x="8.5" y="15" width="4.2" height="4.2" rx="1"/><rect x="13.9" y="15" width="4.2" height="4.2" rx="1"/><rect x="19.3" y="15" width="4.2" height="4.2" rx="1" opacity=".5"/><rect x="8.5" y="20.6" width="4.2" height="4.2" rx="1" opacity=".5"/><rect x="13.9" y="20.6" width="4.2" height="4.2" rx="1" opacity=".5"/><rect x="19.3" y="20.6" width="4.2" height="4.2" rx="1" opacity=".5"/></g></svg>';

// ---------- i18n -------------------------------------------------------------
const T = {
  ar:{app:"تقويم البيت",cal:"التقويم",my:"مهامي",ev:"التقييم",set:"الإعدادات",
    task:"مهمة",event:"حدث",note:"ملاحظة",add:"إضافة",save:"حفظ",cancel:"إلغاء",none:"لا يوجد شيء في هذا اليوم",
    title:"العنوان",date:"التاريخ",type:"النوع",vis:"الخصوصية",v_private:"خاص (أنا فقط)",v_family:"كل العائلة",
    done:"تم",not:"لم يتم",Y:"نعم",A:"تقريباً",N:"لا",
    roles:{manager:"المدير",asst_manager:"مساعد المدير",member:"عضو",assistant:"مساعد"},
    denied:"هذا القسم متاح للمدير ومساعد المدير فقط.",adm:"التقييم الإداري (سري)",
    today:"اليوم",allday:"بدون وقت محدد",time:"الوقت (اختياري)",
    signin:"تسجيل الدخول",signup:"إنشاء حساب",email:"البريد الإلكتروني",pass:"كلمة المرور",
    name:"اسمك",noacct:"ماعندك حساب؟",haveacct:"عندك حساب؟",
    welcome:"مرحباً بك",createfam:"أنشئ عائلة جديدة",joinfam:"انضم لعائلة بكود دعوة",
    famname:"اسم العائلة",code:"كود الدعوة",invite:"دعوة فرد جديد",invitegen:"توليد كود دعوة",
    invitenote:"شارك هذا الكود مع فرد العائلة، صالح 7 أيام ولمرة واحدة.",
    role:"الدور",signout:"تسجيل الخروج",lang:"اللغة",loading:"جاري التحميل…",
    err_login:"تعذّر الدخول، تأكد من البريد وكلمة المرور.",err_signup:"تعذّر إنشاء الحساب.",
    err_code:"كود غير صحيح أو منتهي.",checkmail:"تحقق من بريدك لتأكيد الحساب ثم سجّل الدخول.",
    assignedto:"مسندة إلى",createdby:"بواسطة",noentries:"لا توجد عناصر",switchfam:"تبديل العائلة",
    cartTab:"السلات",c_item:"الغرض",c_qty:"الكمية",c_note:"ملاحظة أو رابط (اختياري)",c_add:"إضافة للسلة",c_empty:"السلة فاضية",
    c_order:"تم الطلب",c_pick:"علّم الأغراض اللي حصلتها، ثم اضغط تم الطلب.",c_hist:"الطلبيات السابقة",
    c_new:"سلة جديدة",c_name:"اسم السلة",c_del:"حذف",c_public:"عامة (كل العائلة)",c_priv:"خاصة",
    delfam:"حذف هذي العائلة",delfamsure:"تأكيد؟ راح تنحذف كل بياناتها نهائيًا.",myfams:"عائلاتي",
    trip:"سفرة",ltrip:"رحلة",countries:"الدول",countries_ph:"مثال: تركيا، جورجيا",ltype:"نوع الرحلة",
    l_chalet:"شاليه",l_camp:"مخيم",l_kashta:"كشتة",l_other:"أخرى",to:"إلى",cost:"التكلفة (اختياري)",pn:"عدد الأشخاص (اختياري)",
    travel:"السفرات والرحلات",tcount:"العدد",tdays:"الأيام",tcost:"إجمالي التكلفة",none2:"لا يوجد شيء بعد",
    trp:"السفرات",ltrp:"الرحلات المحلية",tcountries:"الدول المزارة",
  },
  en:{app:"Household Calendar",cal:"Calendar",my:"My Tasks",ev:"Evaluation",set:"Settings",
    task:"Task",event:"Event",note:"Note",add:"Add",save:"Save",cancel:"Cancel",none:"Nothing on this day",
    title:"Title",date:"Date",type:"Type",vis:"Visibility",v_private:"Private (only me)",v_family:"Entire family",
    done:"Done",not:"Not done",Y:"YES",A:"APPROX",N:"NO",
    roles:{manager:"Manager",asst_manager:"Assistant Manager",member:"Member",assistant:"Assistant"},
    denied:"This section is for the Manager and Assistant Manager only.",adm:"Administrative evaluation (confidential)",
    today:"Today",allday:"No specific time",time:"Time (optional)",
    signin:"Sign in",signup:"Create account",email:"Email",pass:"Password",
    name:"Your name",noacct:"No account?",haveacct:"Have an account?",
    welcome:"Welcome",createfam:"Create a new family",joinfam:"Join a family with an invite code",
    famname:"Family name",code:"Invite code",invite:"Invite someone",invitegen:"Generate invite code",
    invitenote:"Share this code with the family member — valid 7 days, single use.",
    role:"Role",signout:"Sign out",lang:"Language",loading:"Loading…",
    err_login:"Could not sign in, check your email and password.",err_signup:"Could not create the account.",
    err_code:"Invalid or expired code.",checkmail:"Check your email to confirm the account, then sign in.",
    assignedto:"Assigned to",createdby:"by",noentries:"No entries",switchfam:"Switch family",
    cartTab:"Carts",c_item:"Item",c_qty:"Qty",c_note:"Note or link (optional)",c_add:"Add to cart",c_empty:"Cart is empty",
    c_order:"Mark ordered",c_pick:"Tick what you found, then press Mark ordered.",c_hist:"Past orders",
    c_new:"New cart",c_name:"Cart name",c_del:"Delete",c_public:"Public (whole family)",c_priv:"Private",
    delfam:"Delete this family",delfamsure:"Confirm? All its data will be permanently deleted.",myfams:"My families",
    trip:"Trip",ltrip:"Local trip",countries:"Countries",countries_ph:"e.g. Turkey, Georgia",ltype:"Trip type",
    l_chalet:"Chalet",l_camp:"Camp",l_kashta:"Kashta",l_other:"Other",to:"To",cost:"Cost (optional)",pn:"Number of people (optional)",
    travel:"Trips & local trips",tcount:"Count",tdays:"Days",tcost:"Total cost",none2:"Nothing yet",
    trp:"Trips",ltrp:"Local trips",tcountries:"Countries visited",
  }
};

// ---------- date helpers ------------------------------------------------------
const D = s => new Date(s+"T00:00:00");
const iso = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const add = (s,n) => { const d=D(s); d.setDate(d.getDate()+n); return iso(d); };
const TD = iso(new Date());
const LOC = { ar: "ar-u-nu-latn", en: "en-GB" };
const COUNTRIES = [["AF", "Afghanistan", "أفغانستان"], ["AL", "Albania", "ألبانيا"], ["DZ", "Algeria", "الجزائر"], ["AD", "Andorra", "أندورا"], ["AO", "Angola", "أنغولا"], ["AR", "Argentina", "الأرجنتين"], ["AM", "Armenia", "أرمينيا"], ["AU", "Australia", "أستراليا"], ["AT", "Austria", "النمسا"], ["AZ", "Azerbaijan", "أذربيجان"], ["BH", "Bahrain", "البحرين"], ["BD", "Bangladesh", "بنغلاديش"], ["BY", "Belarus", "بيلاروسيا"], ["BE", "Belgium", "بلجيكا"], ["BZ", "Belize", "بليز"], ["BJ", "Benin", "بنين"], ["BT", "Bhutan", "بوتان"], ["BO", "Bolivia", "بوليفيا"], ["BA", "Bosnia and Herzegovina", "البوسنة والهرسك"], ["BW", "Botswana", "بوتسوانا"], ["BR", "Brazil", "البرازيل"], ["BN", "Brunei", "بروناي"], ["BG", "Bulgaria", "بلغاريا"], ["BF", "Burkina Faso", "بوركينا فاسو"], ["BI", "Burundi", "بوروندي"], ["KH", "Cambodia", "كمبوديا"], ["CM", "Cameroon", "الكاميرون"], ["CA", "Canada", "كندا"], ["CV", "Cape Verde", "الرأس الأخضر"], ["CF", "Central African Republic", "جمهورية أفريقيا الوسطى"], ["TD", "Chad", "تشاد"], ["CL", "Chile", "تشيلي"], ["CN", "China", "الصين"], ["CO", "Colombia", "كولومبيا"], ["KM", "Comoros", "جزر القمر"], ["CG", "Congo", "الكونغو"], ["CD", "DR Congo", "الكونغو الديمقراطية"], ["CR", "Costa Rica", "كوستاريكا"], ["HR", "Croatia", "كرواتيا"], ["CU", "Cuba", "كوبا"], ["CY", "Cyprus", "قبرص"], ["CZ", "Czechia", "التشيك"], ["DK", "Denmark", "الدنمارك"], ["DJ", "Djibouti", "جيبوتي"], ["DO", "Dominican Republic", "جمهورية الدومينيكان"], ["EC", "Ecuador", "الإكوادور"], ["EG", "Egypt", "مصر"], ["SV", "El Salvador", "السلفادور"], ["GQ", "Equatorial Guinea", "غينيا الاستوائية"], ["ER", "Eritrea", "إريتريا"], ["EE", "Estonia", "إستونيا"], ["SZ", "Eswatini", "إسواتيني"], ["ET", "Ethiopia", "إثيوبيا"], ["FJ", "Fiji", "فيجي"], ["FI", "Finland", "فنلندا"], ["FR", "France", "فرنسا"], ["GA", "Gabon", "الغابون"], ["GM", "Gambia", "غامبيا"], ["GE", "Georgia", "جورجيا"], ["DE", "Germany", "ألمانيا"], ["GH", "Ghana", "غانا"], ["GR", "Greece", "اليونان"], ["GT", "Guatemala", "غواتيمالا"], ["GN", "Guinea", "غينيا"], ["GY", "Guyana", "غيانا"], ["HT", "Haiti", "هايتي"], ["HN", "Honduras", "هندوراس"], ["HK", "Hong Kong", "هونغ كونغ"], ["HU", "Hungary", "المجر"], ["IS", "Iceland", "آيسلندا"], ["IN", "India", "الهند"], ["ID", "Indonesia", "إندونيسيا"], ["IR", "Iran", "إيران"], ["IQ", "Iraq", "العراق"], ["IE", "Ireland", "أيرلندا"], ["IL", "Israel", "إسرائيل"], ["IT", "Italy", "إيطاليا"], ["CI", "Côte d'Ivoire", "ساحل العاج"], ["JM", "Jamaica", "جامايكا"], ["JP", "Japan", "اليابان"], ["JO", "Jordan", "الأردن"], ["KZ", "Kazakhstan", "كازاخستان"], ["KE", "Kenya", "كينيا"], ["KW", "Kuwait", "الكويت"], ["KG", "Kyrgyzstan", "قيرغيزستان"], ["LA", "Laos", "لاوس"], ["LV", "Latvia", "لاتفيا"], ["LB", "Lebanon", "لبنان"], ["LS", "Lesotho", "ليسوتو"], ["LR", "Liberia", "ليبيريا"], ["LY", "Libya", "ليبيا"], ["LI", "Liechtenstein", "ليختنشتاين"], ["LT", "Lithuania", "ليتوانيا"], ["LU", "Luxembourg", "لوكسمبورغ"], ["MO", "Macau", "ماكاو"], ["MG", "Madagascar", "مدغشقر"], ["MW", "Malawi", "مالاوي"], ["MY", "Malaysia", "ماليزيا"], ["MV", "Maldives", "المالديف"], ["ML", "Mali", "مالي"], ["MT", "Malta", "مالطا"], ["MR", "Mauritania", "موريتانيا"], ["MU", "Mauritius", "موريشيوس"], ["MX", "Mexico", "المكسيك"], ["MD", "Moldova", "مولدوفا"], ["MC", "Monaco", "موناكو"], ["MN", "Mongolia", "منغوليا"], ["ME", "Montenegro", "الجبل الأسود"], ["MA", "Morocco", "المغرب"], ["MZ", "Mozambique", "موزمبيق"], ["MM", "Myanmar", "ميانمار"], ["NA", "Namibia", "ناميبيا"], ["NP", "Nepal", "نيبال"], ["NL", "Netherlands", "هولندا"], ["NZ", "New Zealand", "نيوزيلندا"], ["NI", "Nicaragua", "نيكاراغوا"], ["NE", "Niger", "النيجر"], ["NG", "Nigeria", "نيجيريا"], ["MK", "North Macedonia", "مقدونيا الشمالية"], ["NO", "Norway", "النرويج"], ["OM", "Oman", "عمان"], ["PK", "Pakistan", "باكستان"], ["PA", "Panama", "بنما"], ["PG", "Papua New Guinea", "بابوا غينيا الجديدة"], ["PY", "Paraguay", "باراغواي"], ["PE", "Peru", "بيرو"], ["PH", "Philippines", "الفلبين"], ["PL", "Poland", "بولندا"], ["PT", "Portugal", "البرتغال"], ["QA", "Qatar", "قطر"], ["RO", "Romania", "رومانيا"], ["RU", "Russia", "روسيا"], ["RW", "Rwanda", "رواندا"], ["SA", "Saudi Arabia", "السعودية"], ["SN", "Senegal", "السنغال"], ["RS", "Serbia", "صربيا"], ["SC", "Seychelles", "سيشل"], ["SL", "Sierra Leone", "سيراليون"], ["SG", "Singapore", "سنغافورة"], ["SK", "Slovakia", "سلوفاكيا"], ["SI", "Slovenia", "سلوفينيا"], ["SO", "Somalia", "الصومال"], ["ZA", "South Africa", "جنوب أفريقيا"], ["KR", "South Korea", "كوريا الجنوبية"], ["SS", "South Sudan", "جنوب السودان"], ["ES", "Spain", "إسبانيا"], ["LK", "Sri Lanka", "سريلانكا"], ["SD", "Sudan", "السودان"], ["SR", "Suriname", "سورينام"], ["SE", "Sweden", "السويد"], ["CH", "Switzerland", "سويسرا"], ["SY", "Syria", "سوريا"], ["TW", "Taiwan", "تايوان"], ["TJ", "Tajikistan", "طاجيكستان"], ["TZ", "Tanzania", "تنزانيا"], ["TH", "Thailand", "تايلاند"], ["TG", "Togo", "توغو"], ["TN", "Tunisia", "تونس"], ["TR", "Turkey", "تركيا"], ["TM", "Turkmenistan", "تركمانستان"], ["UG", "Uganda", "أوغندا"], ["UA", "Ukraine", "أوكرانيا"], ["AE", "United Arab Emirates", "الإمارات"], ["GB", "United Kingdom", "بريطانيا"], ["US", "United States", "أمريكا"], ["UY", "Uruguay", "أوروغواي"], ["UZ", "Uzbekistan", "أوزبكستان"], ["VU", "Vanuatu", "فانواتو"], ["VE", "Venezuela", "فنزويلا"], ["VN", "Vietnam", "فيتنام"], ["YE", "Yemen", "اليمن"], ["ZM", "Zambia", "زامبيا"], ["ZW", "Zimbabwe", "زيمبابوي"]];
function fd(d){ try{ return D(d).toLocaleDateString(LOC[S.lang]||"en-GB",{weekday:"long",day:"numeric",month:"long"});}catch(e){return d;} }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
const t = k => (T[S.lang] && T[S.lang][k]) || T.en[k] || k;

// ---------- app state ----------------------------------------------------------
let S = {
  lang: localStorage.getItem("hh_lang") || "ar",
  tab: "cal",
  sel: TD,
  cur: TD.slice(0,7),
  modal: null,
  session: null,
  memberships: [], // every family this user belongs to
  activeFamilyId: localStorage.getItem("hh_active_family") || null,
  members: [],     // all memberships in the active family (for names/assign)
  entries: [],
  completions: [],
  evaluations: [],
  carts: [],
  cartItems: [],
  authMode: "signin",
  authErr: "",
  onboardMode: "create",
};

function me(){ return S.members.find(m => m.user_id === S.session.user.id) || null; }
function myMembership(){ return S.memberships.find(m => m.family_id === S.activeFamilyId); }
function isAdmin(){ const m = myMembership(); return m && (m.role==="manager"||m.role==="asst_manager"); }
function memberName(id){ const m = S.members.find(x=>x.id===id); return m ? esc(m.display_name) : "?"; }

// ---------- rendering ------------------------------------------------------
function root(){ return document.getElementById("root"); }

function render(){
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll(".modal").forEach(m => m.remove()); // clear any modal left over from the previous render
  if (!S.session) return renderAuth();
  if (!myMembership()) return renderOnboard();
  renderApp();
}

function renderAuth(){
  const m = S.authMode;
  root().innerHTML = `
  <div class="center-wrap"><div class="card authcard">
    <h2 style="display:flex;align-items:center;gap:10px">${LOGO}<span>${esc(t("app"))}</span></h2>
    <div class="sg" style="margin-bottom:14px">
      <button class="${m==="signin"?"p":""}" onclick="S.authMode='signin';S.authErr='';render()">${esc(t("signin"))}</button>
      <button class="${m==="signup"?"p":""}" onclick="S.authMode='signup';S.authErr='';render()">${esc(t("signup"))}</button>
    </div>
    <form id="authform">
      ${m==="signup" ? `<label>${esc(t("name"))}</label><input name="name" required>` : ""}
      <label>${esc(t("email"))}</label><input name="email" type="email" required autocomplete="username">
      <label>${esc(t("pass"))}</label><input name="pass" type="password" required minlength="6" autocomplete="${m==="signup"?"new-password":"current-password"}">
      ${S.authErr ? `<div class="err">${esc(S.authErr)}</div>` : ""}
      <button class="p" type="submit" style="width:100%;margin-top:14px">${esc(t(m))}</button>
    </form>
    <p class="mu" style="margin-top:14px;text-align:center">
      <a href="#" onclick="S.lang=S.lang==='ar'?'en':'ar';localStorage.setItem('hh_lang',S.lang);render();return false">${S.lang==="ar"?"English":"العربية"}</a>
    </p>
  </div></div>`;
  document.getElementById("authform").onsubmit = onAuthSubmit;
}

async function onAuthSubmit(e){
  e.preventDefault();
  const f = new FormData(e.target);
  const email = f.get("email"), pass = f.get("pass"), name = f.get("name");
  S.authErr = "";
  if (S.authMode === "signup"){
    const { error } = await sb.auth.signUp({ email, password: pass, options: { data: { name } } });
    if (error){ S.authErr = error.message || t("err_signup"); render(); return; }
    S.authErr = "";
    alert(t("checkmail"));
    S.authMode = "signin"; render();
  } else {
    const { error } = await sb.auth.signInWithPassword({ email, password: pass });
    if (error){ S.authErr = error.message || t("err_login"); render(); return; }
    // onAuthStateChange will pick this up and call boot()
  }
}

function renderOnboard(){
  const mode = S.onboardMode;
  root().innerHTML = `
  <div class="center-wrap"><div class="card authcard">
    <h2>${esc(t("welcome"))}</h2>
    <div class="sg" style="margin-bottom:14px">
      <button class="${mode==="create"?"p":""}" onclick="S.onboardMode='create';render()">${esc(t("createfam"))}</button>
      <button class="${mode==="join"?"p":""}" onclick="S.onboardMode='join';render()">${esc(t("joinfam"))}</button>
    </div>
    <form id="onbform">
      <label>${esc(t("name"))}</label><input name="name" required value="${esc(S.session.user.user_metadata?.name||"")}">
      ${mode==="create"
        ? `<label>${esc(t("famname"))}</label><input name="fam" required>`
        : `<label>${esc(t("code"))}</label><input name="code" required style="text-transform:uppercase">`}
      ${S.authErr ? `<div class="err">${esc(S.authErr)}</div>` : ""}
      <button class="p" type="submit" style="width:100%;margin-top:14px">${esc(t("save"))}</button>
    </form>
    <p class="mu" style="margin-top:14px;text-align:center"><a href="#" onclick="signOut();return false">${esc(t("signout"))}</a></p>
  </div></div>`;
  document.getElementById("onbform").onsubmit = onOnboardSubmit;
}

async function onOnboardSubmit(e){
  e.preventDefault();
  const f = new FormData(e.target);
  const name = f.get("name");
  S.authErr = "";
  if (S.onboardMode === "create"){
    const { data, error } = await sb.rpc("create_family", { p_name: f.get("fam"), p_display_name: name });
    if (error){ S.authErr = error.message; render(); return; }
    S.activeFamilyId = data;
  } else {
    const { data: newMembershipId, error } = await sb.rpc("redeem_invite", { p_code: f.get("code"), p_display_name: name });
    if (error){ S.authErr = t("err_code"); render(); return; }
    await loadMemberships();
    const joined = S.memberships.find(m => m.id === newMembershipId);
    S.activeFamilyId = joined ? joined.family_id : S.memberships[0]?.family_id;
  }
  localStorage.setItem("hh_active_family", S.activeFamilyId);
  await loadMemberships();
  await loadFamilyData();
  render();
}

function renderApp(){
  const mm = myMembership();
  const tabs = [["my","checkc",t("my")],["cal","cal",t("cal")],["cart","cart",t("cartTab")]];
  if (isAdmin()) tabs.push(["ev","eval",t("ev")]);
  tabs.push(["set","set",t("set")]);
  root().innerHTML = `
  <header>
    <b id="ttl">${LOGO}<span>${esc(t("app"))}</span></b>
    <select onchange="S.lang=this.value;localStorage.setItem('hh_lang',S.lang);render()">
      <option value="ar" ${S.lang==="ar"?"selected":""}>العربية</option>
      <option value="en" ${S.lang==="en"?"selected":""}>English</option>
    </select>
  </header>
  <main id="app"></main>
  <nav>${tabs.map(([k,icon,label])=>`<button class="${S.tab===k?"a":""}" onclick="S.tab='${k}';render()"><span class="ni">${icn(icon,22)}</span><span>${esc(label)}</span></button>`).join("")}</nav>`;
  const app = document.getElementById("app");
  if (S.tab==="cal") app.innerHTML = viewCalendar();
  else if (S.tab==="my") app.innerHTML = viewMy();
  else if (S.tab==="cart") app.innerHTML = viewCarts();
  else if (S.tab==="ev") app.innerHTML = isAdmin() ? viewEval() : `<div class="card">${esc(t("denied"))}</div>`;
  else if (S.tab==="set") app.innerHTML = viewSettings();
  if (S.modal) renderModal();
}

// ---------- Calendar tab -----------------------------------------------------
function monthGrid(ym){
  const [y,mo] = ym.split("-").map(Number);
  const first = new Date(y, mo-1, 1);
  const startDow = first.getDay();
  const days = new Date(y, mo, 0).getDate();
  const cells = [];
  for (let i=0;i<startDow;i++) cells.push(null);
  for (let d=1; d<=days; d++) cells.push(iso(new Date(y,mo-1,d)));
  return cells;
}
function entriesOn(dateStr){
  return S.entries.filter(e => e.entry_date === dateStr || (e.end_date && dateStr >= e.entry_date && dateStr <= e.end_date));
}
function viewCalendar(){
  const wd = S.lang==="ar" ? ["ح","ن","ث","ر","خ","ج","س"] : ["S","M","T","W","T","F","S"];
  const cells = monthGrid(S.cur);
  const monthLabel = new Date(S.cur+"-01T00:00:00").toLocaleDateString(LOC[S.lang]||"en-GB",{month:"long",year:"numeric"});
  const catColor = { task:"var(--pr)", note:"var(--nt)", event:"var(--ev)" };
  return `
  <div class="card">
    <h3>
      <button onclick="shiftMonth(-1)" aria-label="‹">${icn("cp")}</button>
      <span style="flex:1;text-align:center">${esc(monthLabel)}</span>
      <button onclick="shiftMonth(1)" aria-label="›">${icn("cn")}</button>
    </h3>
    <div class="grid">
      ${wd.map(w=>`<div class="h">${w}</div>`).join("")}
      ${cells.map(d => {
        if (!d) return `<div></div>`;
        const es = entriesOn(d);
        return `<div class="day ${d===TD?"td":""} ${d===S.sel?"sel":""}" onclick="S.sel='${d}';render()">
          <div class="n">${Number(d.slice(8))}</div>
          ${es.slice(0,3).map(e=>`<div class="it" style="--c:${catColor[e.category]||"var(--pr)"}">${esc(e.title)}</div>`).join("")}
        </div>`;
      }).join("")}
    </div>
  </div>
  <div class="card">
    <h3>${esc(fd(S.sel))} <button class="p" style="margin-inline-start:auto" onclick="openAddModal()">${icn("plus",16)} ${esc(t("add"))}</button></h3>
    ${dayList(S.sel)}
  </div>`;
}
function categoryLabel(cat){
  if (cat==="trip") return t("trip");
  if (cat==="local_trip") return t("ltrip");
  return t(cat);
}
function travelSection(){
  return tripsBlock("trip", "plane", t("trp")) + tripsBlock("local_trip", "tent", t("ltrp"));
}
function tripsBlock(category, icon, label){
  const list = S.entries.filter(e => e.category===category)
    .sort((a,b)=> b.entry_date.localeCompare(a.entry_date));
  if (!list.length) return "";
  const days = e => (D(e.end_date||e.entry_date) - D(e.entry_date))/86400000 + 1;
  const totalDays = list.reduce((s,e)=>s+days(e),0);
  const totalCost = list.reduce((s,e)=>s+(Number(e.cost)||0),0);
  const countryCount = category==="trip" ? new Set(list.flatMap(e=>e.countries||[])).size : null;
  return `<details class="acc"><summary>${icn(icon,20)}<span>${esc(label)}</span></summary><div>
    <div class="sg" style="margin-bottom:10px">
      <span class="tag">${esc(t("tcount"))}: ${list.length}</span>
      <span class="tag">${esc(t("tdays"))}: ${totalDays}</span>
      ${countryCount!=null ? `<span class="tag">${esc(t("tcountries"))}: ${countryCount}</span>` : ""}
      ${totalCost ? `<span class="tag">${esc(t("tcost"))}: ${totalCost}</span>` : ""}
    </div>
    ${list.map(e => `
      <div class="row">
        <span><b>${esc(e.title)}</b> <span class="mu">${e.entry_date}${e.end_date&&e.end_date!==e.entry_date?" – "+e.end_date:""}</span>${e.cost?` <span class="tag">${e.cost}</span>`:""}</span>
        ${isAdmin() ? `<button onclick="deleteEntry('${e.id}')">${icn("trash",16)}</button>` : ""}
      </div>`).join("")}
  </div></details>`;
}
function shiftMonth(n){
  const [y,m] = S.cur.split("-").map(Number);
  const d = new Date(y, m-1+n, 1);
  S.cur = d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
  render();
}
function dayList(dateStr){
  const es = entriesOn(dateStr);
  if (!es.length) return `<p class="mu">${esc(t("none"))}</p>`;
  return es.map(e => `
    <div class="row">
      <span>
        <span class="tag tc" style="--c:${e.category==="task"?"var(--pr)":e.category==="note"?"var(--nt)":"var(--ev)"}">${esc(categoryLabel(e.category))}</span>
        <b>${esc(e.title)}</b>
        ${e.entry_time ? `<span class="mu">${e.entry_time.slice(0,5)}</span>` : ""}
      </span>
      ${isAdmin() && e.created_by !== S.session.user.id ? `<button onclick="deleteEntry('${e.id}')">${icn("trash",16)}</button>` : ""}
    </div>`).join("");
}

// ---------- My Tasks tab -----------------------------------------------------
function openAddModalToday(){ S.sel = TD; openAddModal(); }
function viewMy(){
  const mm = myMembership();
  const myTasks = S.entries.filter(e => e.category==="task" && e.entry_date===TD &&
    (e.assigned_to.includes(mm.id) || e.created_by===S.session.user.id));
  const header = `<h3>${esc(t("today"))} <button class="p" style="margin-inline-start:auto" onclick="openAddModalToday()">${icn("plus",16)} ${esc(t("add"))}</button></h3>`;
  if (!myTasks.length) return `<div class="card">${header}<p class="mu">${esc(t("noentries"))}</p></div>`;
  return `<div class="card">${header}` + myTasks.map(e => {
    const c = S.completions.find(c=>c.entry_id===e.id && c.member_id===mm.id && c.occurrence_date===TD);
    const doneNow = c && c.done;
    return `<div class="row">
      <span><b>${esc(e.title)}</b>${e.entry_time?` <span class="mu">${e.entry_time.slice(0,5)}</span>`:""}</span>
      <div class="sg">
        <button class="${doneNow?"on-done":""}" onclick="toggleDone('${e.id}',${!doneNow})">${icn("check",16)} ${esc(t("done"))}</button>
      </div>
    </div>`;
  }).join("") + `</div>`;
}
async function toggleDone(entryId, done){
  const mm = myMembership();
  const { error } = await sb.from("completions").upsert({
    entry_id: entryId, member_id: mm.id, occurrence_date: TD, done, done_at: done ? new Date().toISOString() : null
  }, { onConflict: "entry_id,member_id,occurrence_date" });
  if (error) { alert(error.message); return; }
  await loadFamilyData(); render();
}

// ---------- Evaluation tab (Manager / Asst. Manager only) -------------------
function viewEval(){
  const rows = S.members.filter(m => m.role==="member" || m.role==="assistant");
  return `<div class="card"><h3>${esc(t("adm"))}</h3>` + rows.map(mem => {
    const ev = S.evaluations.find(e => e.member_id===mem.id && e.occurrence_date===S.sel);
    return `<div class="row">
      <b>${esc(mem.display_name)}</b>
      <div class="sg">
        <button class="${ev&&ev.value==='yes'?'on-Y':''}" onclick="setEval('${mem.id}','yes')">${esc(t("Y"))}</button>
        <button class="${ev&&ev.value==='approx'?'on-A':''}" onclick="setEval('${mem.id}','approx')">${esc(t("A"))}</button>
        <button class="${ev&&ev.value==='no'?'on-N':''}" onclick="setEval('${mem.id}','no')">${esc(t("N"))}</button>
      </div>
    </div>`;
  }).join("") + `</div>`;
}
async function setEval(memberId, value){
  const { data: existing } = await sb.from("evaluations").select("*")
    .eq("member_id", memberId).eq("occurrence_date", S.sel).eq("family_id", S.activeFamilyId).maybeSingle();
  if (existing){
    await sb.from("evaluation_history").insert({ evaluation_id: existing.id, old_value: existing.value, new_value: value, changed_by: S.session.user.id });
    await sb.from("evaluations").update({ value, evaluated_by: S.session.user.id }).eq("id", existing.id);
  } else {
    const { data } = await sb.from("evaluations").insert({
      family_id: S.activeFamilyId, member_id: memberId, occurrence_date: S.sel, value, evaluated_by: S.session.user.id
    }).select().single();
    if (data) await sb.from("evaluation_history").insert({ evaluation_id: data.id, old_value: null, new_value: value, changed_by: S.session.user.id });
  }
  await loadFamilyData(); render();
}

// ---------- Carts tab ---------------------------------------------------------
function canOrder(cart){
  const mm = myMembership();
  return isAdmin() || (cart.orderers||[]).includes(mm.id);
}
function canAddTo(cart){
  const mm = myMembership();
  return isAdmin() || cart.is_public || (cart.participants||[]).includes(mm.id);
}
function viewCarts(){
  const mm = myMembership();
  let html = "";
  S.carts.forEach(cart => {
    const items = S.cartItems.filter(i => i.cart_id===cart.id);
    const active = items.filter(i=>!i.ordered);
    const past = items.filter(i=>i.ordered);
    html += `<div class="card">
      <h3>${icn("cart",18)} ${esc(cart.name)} ${isAdmin()?`<button style="margin-inline-start:auto" onclick="deleteCart('${cart.id}')">${icn("trash",16)}</button>`:""}</h3>
      ${active.length ? active.map(i => `
        <div class="row">
          <span><input type="checkbox" ${i.found_it?"checked":""} onchange="toggleFound('${i.id}',this.checked)"> ${esc(i.label)}${i.qty>1?` <span class="tag">×${i.qty}</span>`:""}${noteHtml(i.note)}</span>
          ${isAdmin()||i.added_by===mm.id ? `<button onclick="deleteCartItem('${i.id}')">${icn("x",14)}</button>` : ""}
        </div>`).join("") : `<p class="mu">${esc(t("c_empty"))}</p>`}
      ${canAddTo(cart) ? `
      <form onsubmit="return addCartItem(event,'${cart.id}')" style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
        <input name="label" placeholder="${esc(t("c_item"))}" required style="flex:2;min-width:100px">
        <input name="qty" type="number" min="1" value="1" placeholder="${esc(t("c_qty"))}" style="width:70px">
        <input name="note" placeholder="${esc(t("c_note"))}" style="flex:1;min-width:140px">
        <button class="p" type="submit">${icn("plus",16)}</button>
      </form>` : ""}
      ${canOrder(cart) && active.some(i=>i.found_it) ? `<button style="margin-top:10px" class="p" onclick="markOrdered('${cart.id}')">${icn("check",16)} ${esc(t("c_order"))}</button>` : ""}
      ${past.length ? `<details style="margin-top:10px"><summary class="mu">${esc(t("c_hist"))} (${past.length})</summary>
        ${past.map(i=>`<div class="row"><span>${esc(i.label)}</span><span class="mu">${i.ordered_at?i.ordered_at.slice(0,10):""}</span></div>`).join("")}
      </details>` : ""}
    </div>`;
  });
  html += `<button class="p" onclick="openNewCartModal()">${icn("plus",16)} ${esc(t("c_new"))}</button>`;
  return html;
}
function noteHtml(note){
  if (!note) return "";
  const isLink = /^https?:\/\//i.test(note.trim());
  return isLink
    ? ` <a href="${esc(note.trim())}" target="_blank" rel="noopener" style="color:var(--pr)">${icn("link",13)} ${esc(note.slice(0,30))}</a>`
    : ` <span class="mu">— ${esc(note)}</span>`;
}
async function addCartItem(e, cartId){
  e.preventDefault();
  const mm = myMembership();
  const label = e.target.label.value.trim();
  const qty = parseInt(e.target.qty.value, 10) || 1;
  const note = e.target.note.value.trim();
  if (!label) return false;
  await sb.from("cart_items").insert({ cart_id: cartId, label, qty, note: note || null, added_by: mm.id });
  e.target.reset();
  await loadFamilyData(); render();
  return false;
}
async function toggleFound(itemId, found){
  await sb.from("cart_items").update({ found_it: found }).eq("id", itemId);
  await loadFamilyData(); render();
}
async function deleteCartItem(itemId){
  await sb.from("cart_items").delete().eq("id", itemId);
  await loadFamilyData(); render();
}
async function markOrdered(cartId){
  if (!confirm(t("c_order")+"?")) return;
  const ids = S.cartItems.filter(i=>i.cart_id===cartId && i.found_it && !i.ordered).map(i=>i.id);
  if (!ids.length) return;
  await sb.from("cart_items").update({ ordered: true, ordered_at: new Date().toISOString() }).in("id", ids);
  await loadFamilyData(); render();
}
async function deleteCart(cartId){
  if (!confirm("?")) return;
  await sb.from("carts").delete().eq("id", cartId);
  await loadFamilyData(); render();
}
function openNewCartModal(){ S.modal = "newcart"; render(); }
async function onNewCartSubmit(e){
  e.preventDefault();
  const f = new FormData(e.target);
  const mm = myMembership();
  const isPublic = f.get("vis") === "public";
  await sb.from("carts").insert({
    family_id: S.activeFamilyId, name: f.get("name"), is_public: isPublic,
    participants: isPublic ? [] : [mm.id], orderers: isAdmin() ? [] : [mm.id],
    created_by: S.session.user.id
  });
  S.modal = null;
  await loadFamilyData(); render();
}

// ---------- Settings tab -----------------------------------------------------
function viewSettings(){
  const mm = myMembership();
  return `
  ${travelSection()}
  <div class="card">
    <h3>${esc(mm.display_name)} <span class="tag">${esc(t("roles")[mm.role]||mm.role)}</span></h3>
    ${S.memberships.length>1 ? `<label>${esc(t("switchfam"))}</label>
      <select onchange="switchFamily(this.value)">
        ${S.memberships.map(m=>`<option value="${m.family_id}" ${m.family_id===S.activeFamilyId?"selected":""}>${esc(m.display_name)} — ${esc(t("roles")[m.role]||m.role)}</option>`).join("")}
      </select>` : ""}
    <button style="margin-top:14px" onclick="signOut()">${icn("lock",16)} ${esc(t("signout"))}</button>
  </div>
  ${isAdmin() ? `<div class="card"><h3>${esc(t("myfams"))}</h3>
    ${S.memberships.filter(m=>m.role==="manager").map(m=>`
      <div class="row"><span>${esc(m.display_name)}</span>
        <button onclick="deleteFamily('${m.family_id}')">${icn("trash",16)} ${esc(t("delfam"))}</button>
      </div>`).join("")}
  </div>` : ""}
  ${isAdmin() ? `<div class="card" id="invitecard"><h3>${esc(t("invite"))}</h3>
    <button class="p" onclick="genInvite()">${icn("key",16)} ${esc(t("invitegen"))}</button>
    <p class="mu">${esc(t("invitenote"))}</p>
    <div id="invcode"></div>
  </div>` : ""}`;
}
async function genInvite(){
  const { data, error } = await sb.rpc("create_invite", { p_family_id: S.activeFamilyId, p_role: "member" });
  if (error){ alert(error.message); return; }
  document.getElementById("invcode").innerHTML = `<p class="card" style="font-size:22px;letter-spacing:3px;text-align:center">${esc(data)}</p>`;
}
async function deleteFamily(familyId){
  if (!confirm(t("delfamsure"))) return;
  const { error } = await sb.from("families").delete().eq("id", familyId);
  if (error){ alert(error.message); return; }
  if (S.activeFamilyId === familyId) S.activeFamilyId = null;
  await loadMemberships();
  await loadFamilyData();
  render();
}
async function switchFamily(familyId){
  S.activeFamilyId = familyId;
  localStorage.setItem("hh_active_family", familyId);
  await loadFamilyData();
  render();
}

// ---------- Add-entry modal --------------------------------------------------
function openAddModal(){ S.modal = "add"; render(); }
function renderModal(){
  if (S.modal === "newcart") return renderNewCartModal();
  if (S.modal !== "add") return;
  const mm = myMembership();
  const el = document.createElement("div");
  el.className = "modal";
  el.innerHTML = `<div>
    <h3>${esc(t("add"))} <button style="margin-inline-start:auto" onclick="S.modal=null;render()">${icn("x",16)}</button></h3>
    <form id="addform">
      <label>${esc(t("type"))}</label>
      <select name="category" onchange="onAddCategoryChange(this.value)">
        <option value="task">${esc(t("task"))}</option><option value="note">${esc(t("note"))}</option><option value="event">${esc(t("event"))}</option>
        <option value="trip">${esc(t("trip"))}</option><option value="local_trip">${esc(t("ltrip"))}</option>
      </select>
      <div id="titlewrap"><label>${esc(t("title"))}</label><input name="title" required></div>
      <div id="tripfields" style="display:none">
        <label>${esc(t("countries"))}</label>
        <select name="countries" multiple size="6">
          ${[...COUNTRIES].sort((a,b)=>(S.lang==="ar"?a[2]:a[1]).localeCompare(S.lang==="ar"?b[2]:b[1]))
            .map(c=>`<option value="${c[0]}">${esc(S.lang==="ar"?c[2]:c[1])}</option>`).join("")}
        </select>
      </div>
      <div id="localfields" style="display:none">
        <label>${esc(t("ltype"))}</label>
        <select name="ltype"><option value="chalet">${esc(t("l_chalet"))}</option><option value="camp">${esc(t("l_camp"))}</option><option value="kashta">${esc(t("l_kashta"))}</option><option value="other">${esc(t("l_other"))}</option></select>
      </div>
      <label id="datelabel">${esc(t("date"))}</label><input name="date" type="date" value="${S.sel}" required>
      <div id="enddatewrap" style="display:none"><label>${esc(t("to"))}</label><input name="enddate" type="date"></div>
      <div id="tripextra" style="display:none">
        <label>${esc(t("cost"))}</label><input name="cost" type="number" step="0.01">
        <label>${esc(t("pn"))}</label><input name="people" type="number" min="1">
      </div>
      <div id="timewrap"><label>${esc(t("time"))}</label><input name="time" type="time"></div>
      ${isAdmin() ? `<label>${esc(t("vis"))}</label>
      <select name="vis"><option value="private">${esc(t("v_private"))}</option><option value="family" selected>${esc(t("v_family"))}</option></select>
      <label>${esc(t("assignedto"))}</label>
      <select name="assign" multiple size="4">${S.members.map(m=>`<option value="${m.id}">${esc(m.display_name)}</option>`).join("")}</select>` : ""}
      <button class="p" type="submit" style="width:100%;margin-top:14px">${esc(t("save"))}</button>
    </form>
  </div>`;
  document.body.appendChild(el);
  el.querySelector("#addform").onsubmit = onAddSubmit;
  el.onclick = (e)=>{ if (e.target===el){ S.modal=null; render(); } };
}
function onAddCategoryChange(cat){
  const isTrip = cat==="trip", isLocal = cat==="local_trip";
  document.getElementById("titlewrap").style.display = (isTrip||isLocal) ? "none" : "";
  document.getElementById("tripfields").style.display = isTrip ? "" : "none";
  document.getElementById("localfields").style.display = isLocal ? "" : "none";
  document.getElementById("enddatewrap").style.display = (isTrip||isLocal) ? "" : "none";
  document.getElementById("tripextra").style.display = (isTrip||isLocal) ? "" : "none";
  document.getElementById("timewrap").style.display = (isTrip||isLocal) ? "none" : "";
  document.getElementById("addform").title.required = !(isTrip||isLocal);
}
async function onAddSubmit(e){
  e.preventDefault();
  const f = new FormData(e.target);
  const cat = f.get("category");
  const assigned = isAdmin() ? Array.from(e.target.assign?.selectedOptions||[]).map(o=>o.value) : [];
  const isPrivate = isAdmin() ? (f.get("vis")==="private") : (cat==="trip"||cat==="local_trip" ? true : true);
  const row = {
    family_id: S.activeFamilyId, kind: (cat==="trip"||cat==="local_trip") ? "event" : cat, category: cat,
    entry_date: f.get("date"), is_private: isPrivate, assigned_to: assigned, created_by: S.session.user.id
  };
  if (cat === "trip"){
    const codes = f.getAll("countries");
    const names = codes.map(code => { const c = COUNTRIES.find(x=>x[0]===code); return c ? (S.lang==="ar"?c[2]:c[1]) : code; });
    row.title = t("trip") + (names.length ? " — " + names.join("، ") : "");
    row.countries = codes;
    row.end_date = f.get("enddate") || f.get("date");
    row.cost = f.get("cost") ? parseFloat(f.get("cost")) : null;
    row.people_count = f.get("people") ? parseInt(f.get("people"),10) : null;
  } else if (cat === "local_trip"){
    const lt = f.get("ltype");
    row.title = t("ltrip") + " — " + t("l_"+lt);
    row.local_trip_type = lt;
    row.end_date = f.get("enddate") || f.get("date");
    row.cost = f.get("cost") ? parseFloat(f.get("cost")) : null;
    row.people_count = f.get("people") ? parseInt(f.get("people"),10) : null;
  } else {
    row.title = f.get("title");
    row.entry_time = f.get("time") || null;
  }
  const { error } = await sb.from("entries").insert(row);
  if (error){ alert(error.message); return; }
  S.modal = null;
  await loadFamilyData();
  render();
}
function renderNewCartModal(){
  const el = document.createElement("div");
  el.className = "modal";
  el.innerHTML = `<div>
    <h3>${esc(t("c_new"))} <button style="margin-inline-start:auto" onclick="S.modal=null;render()">${icn("x",16)}</button></h3>
    <form id="newcartform">
      <label>${esc(t("c_name"))}</label><input name="name" required>
      <label>${esc(t("vis"))}</label>
      <select name="vis"><option value="public">${esc(t("c_public"))}</option><option value="private">${esc(t("c_priv"))}</option></select>
      <button class="p" type="submit" style="width:100%;margin-top:14px">${esc(t("save"))}</button>
    </form>
  </div>`;
  document.body.appendChild(el);
  el.querySelector("#newcartform").onsubmit = onNewCartSubmit;
  el.onclick = (e)=>{ if (e.target===el){ S.modal=null; render(); } };
}
async function deleteEntry(id){
  if (!confirm("?")) return;
  await sb.from("entries").delete().eq("id", id);
  await loadFamilyData(); render();
}

// ---------- data loading ----------------------------------------------------
async function loadMemberships(){
  const { data } = await sb.from("memberships").select("*").eq("user_id", S.session.user.id);
  S.memberships = data || [];
  if (!S.activeFamilyId || !S.memberships.find(m=>m.family_id===S.activeFamilyId)){
    S.activeFamilyId = S.memberships[0]?.family_id || null;
  }
}
async function loadFamilyData(){
  if (!S.activeFamilyId) return;
  const [{data: members}, {data: entries}, {data: completions}, {data: carts}] = await Promise.all([
    sb.from("memberships").select("*").eq("family_id", S.activeFamilyId),
    sb.from("entries").select("*").eq("family_id", S.activeFamilyId),
    sb.from("completions").select("*"),
    sb.from("carts").select("*").eq("family_id", S.activeFamilyId).eq("archived", false),
  ]);
  S.members = members || [];
  S.entries = (entries || []).map(e => ({...e, assigned_to: e.assigned_to||[]}));
  S.completions = completions || [];
  S.carts = carts || [];
  if (S.carts.length){
    const { data: items } = await sb.from("cart_items").select("*").in("cart_id", S.carts.map(c=>c.id));
    S.cartItems = items || [];
  } else S.cartItems = [];
  if (isAdmin()){
    const { data: evals } = await sb.from("evaluations").select("*").eq("family_id", S.activeFamilyId);
    S.evaluations = evals || [];
  }
}

let realtimeChannel = null;
function subscribeRealtime(){
  if (realtimeChannel) sb.removeChannel(realtimeChannel);
  if (!S.activeFamilyId) return;
  realtimeChannel = sb.channel("family-"+S.activeFamilyId)
    .on("postgres_changes", { event: "*", schema: "public", table: "entries", filter: "family_id=eq."+S.activeFamilyId }, async ()=>{ await loadFamilyData(); render(); })
    .on("postgres_changes", { event: "*", schema: "public", table: "completions" }, async ()=>{ await loadFamilyData(); render(); })
    .on("postgres_changes", { event: "*", schema: "public", table: "evaluations", filter: "family_id=eq."+S.activeFamilyId }, async ()=>{ await loadFamilyData(); render(); })
    .subscribe();
}

// ---------- auth lifecycle --------------------------------------------------
async function boot(){
  const { data: { session } } = await sb.auth.getSession();
  S.session = session;
  if (session){
    await loadMemberships();
    await loadFamilyData();
    subscribeRealtime();
  }
  render();
}
sb.auth.onAuthStateChange(async (_event, session) => {
  S.session = session;
  if (session){
    await loadMemberships();
    await loadFamilyData();
    subscribeRealtime();
  } else {
    S.memberships = []; S.members = []; S.entries = []; S.completions = []; S.evaluations = [];
  }
  render();
});
async function signOut(){ await sb.auth.signOut(); }

boot();
