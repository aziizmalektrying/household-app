/* =============================================================================
   Household Calendar — real production app (Supabase auth + database)
   Phase 1: auth, family create/join, Calendar, My Tasks, private Evaluation,
   Settings (language + sign out). Carts / trips / warranties / themes / child
   & wall modes are ported next — this file is written to make that easy:
   same T{} dictionary shape and icon set as the demo, one `render()` entrypoint.
   ========================================================================== */

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ---------- icons (same set as the design-approved demo) -------------------
const IP = {"home":"<path d=\"M3 10.5 12 3l9 7.5\"/><path d=\"M5 9.5V20h14V9.5\"/><path d=\"M10 20v-5h4v5\"/>","cart":"<circle cx=\"9\" cy=\"20\" r=\"1.3\"/><circle cx=\"18\" cy=\"20\" r=\"1.3\"/><path d=\"M2.5 3.5h3l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.1l1.4-6.3H6.4\"/>","cal":"<rect x=\"3\" y=\"4.5\" width=\"18\" height=\"16\" rx=\"2.5\"/><path d=\"M3 9.5h18M8 2.5v4M16 2.5v4\"/>","shield":"<path d=\"M12 3 4.5 6v5.5c0 4.6 3.1 8 7.5 9.5 4.4-1.5 7.5-4.9 7.5-9.5V6z\"/><path d=\"M9 12l2 2 4-4\"/>","wrench":"<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z\"/>","car":"<path d=\"M4 16.5v-4l2-5.5h12l2 5.5v4zM4 12.5h16M6.5 16.5V19M17.5 16.5V19\"/>","bulb":"<path d=\"M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z\"/>","snow":"<path d=\"M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 4 12 6l2.5-2M9.5 20l2.5-2 2.5 2\"/>","clip":"<path d=\"M20 11.5l-7.7 7.7a5 5 0 0 1-7-7l8-8a3.3 3.3 0 0 1 4.7 4.7l-8 8a1.7 1.7 0 0 1-2.4-2.4l7.4-7.3\"/>","plane":"<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z\"/>","tent":"<path d=\"M2.5 20h19M4 20 12 5l8 15M12 5v15M9.5 20 12 14.5 14.5 20\"/>","globe":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z\"/>","link":"<path d=\"M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1\"/>","eval":"<rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2.5\"/><path d=\"M9 4V2.8h6V4M9 12.5l2.2 2.2L15.5 10\"/>","set":"<path d=\"M4 7h9M17 7h3M4 17h3M11 17h9\"/><circle cx=\"15\" cy=\"7\" r=\"2.2\"/><circle cx=\"9\" cy=\"17\" r=\"2.2\"/>","bell":"<path d=\"M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15z\"/><path d=\"M10 20.5a2 2 0 0 0 4 0\"/>","lock":"<rect x=\"5\" y=\"10.5\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 10.5V8a4 4 0 0 1 8 0v2.5\"/>","users":"<circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3 20c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2\"/><path d=\"M15.5 4.8a3.2 3.2 0 0 1 0 6.4M17.5 14.9c1.8.7 3 2.4 3.5 5.1\"/>","repeat":"<path d=\"M4 11V9a3 3 0 0 1 3-3h12l-3-3M20 13v2a3 3 0 0 1-3 3H5l3 3\"/>","check":"<path d=\"M5 12.5l4.5 4.5L19 7.5\"/>","checkc":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8 12.5l2.8 2.8L16.5 9\"/>","circle":"<circle cx=\"12\" cy=\"12\" r=\"9\"/>","clock":"<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 7.5V12l3 2\"/>","plus":"<path d=\"M12 5v14M5 12h14\"/>","trash":"<path d=\"M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v5M14 11v5\"/>","swap":"<path d=\"M4 8h15l-3-3M20 16H5l3 3\"/>","key":"<circle cx=\"8\" cy=\"15\" r=\"4\"/><path d=\"M11 12l8-8M16 7l2.5 2.5M18.5 4.5 21 7\"/>","x":"<path d=\"M6 6l12 12M18 6 6 18\"/>","cp":"<path d=\"M15 6l-6 6 6 6\"/>","cn":"<path d=\"M9 6l6 6-6 6\"/>","star":"<path d=\"M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z\"/>","monitor":"<rect x=\"3\" y=\"4\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M8 20h8M12 16v4\"/>","smile":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8.5 14.5c1.8 2 5.2 2 7 0M9 10h.01M15 10h.01\"/>","palette":"<path d=\"M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5c0-4-4-7.2-9-7.2z\"/><circle cx=\"7.5\" cy=\"11\" r=\"1\"/><circle cx=\"10.5\" cy=\"7.5\" r=\"1\"/><circle cx=\"15\" cy=\"8\" r=\"1\"/>","box":"<path d=\"M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z\"/><path d=\"M3.5 7.5 12 12l8.5-4.5M12 12v9\"/>","copy":"<rect x=\"8\" y=\"8\" width=\"12\" height=\"13\" rx=\"2\"/><path d=\"M16 8V5.5A1.5 1.5 0 0 0 14.5 4H5.5A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8\"/>"};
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
    trp:"السفرات",ltrp:"الرحلات المحلية",tcountries:"الدول المزارة",search:"ابحث عن دولة",
    war:"الكفالات",mnt:"الصيانة",w_add:"إضافة كفالة",m_add:"إضافة صيانة",item:"اسم الجهاز أو الغرض",
    pdate:"تاريخ الشراء",dur:"مدة الكفالة (بالشهور)",rem:"تنبيه قبل (أيام)",price:"السعر (اختياري)",
    ends:"تنتهي",days:"يوم",expired:"منتهية",active:"سارية",soon:"قريباً",overdue:"متأخرة",
    cat:"الفئة",c_car:"السيارة",c_home:"البيت",c_ac:"المكيفات",c_other:"أخرى",
    every:"التكرار كل (شهر) — اختياري",last:"آخر مرة",next:"القادم",mdone:"تمت الآن",hist:"مرة صيانة",
    worth:"قيمة الأجهزة",thisyear:"تكلفة هذه السنة",none2:"لا يوجد شيء بعد",del:"حذف",
    car:"صيانة السيارة",home:"صيانة البيت",ac:"صيانة المكيفات",stats:"إحصائيات",
    wimg:"صورة الكفالة أو الفاتورة (اختياري)",wadd:"إضافة صورة",wchg:"تغيير الصورة",close:"إغلاق",due:"الموعد",
    theme_t:"المظهر والخط",th_color:"الثيم (لون البرنامج)",th_mode:"الوضع",m_auto:"تلقائي",m_light:"فاتح",m_dark:"داكن",fs_t:"حجم الخط في التقويم",
    th_teal:"أخضر مزرق (الافتراضي)",th_blue:"أزرق",th_green:"أخضر",th_purple:"بنفسجي",th_rose:"وردي",th_orange:"برتقالي",th_gray:"رمادي",
    perm_t:"الصلاحيات",p_assign:"السماح بإسناد المهام للآخرين",p_shared:"السماح بإنشاء أحداث وملاحظات مشتركة",
    simple_t:"البرنامج الميسر",simple_on:"تفعيل البرنامج الميسر",simple_note:"يبقى بالأسفل: التقويم، مهامي، الإعدادات. بقية التبويبات تنتقل داخل الإعدادات.",pins_t:"تبويبات تبي تظهر بالأسفل (اختياري)",
    kids_t:"وضع الطفل",kid_on:"تفعيل وضع الطفل",kid_cal:"إظهار التقويم",kid_none:"ما فيه أعضاء",
    walls_t:"حسابات الحائط",w_new:"إضافة حساب حائط",w_name:"اسم الحساب (مثال: حائط المطبخ)",w_tabs:"التبويبات الظاهرة",w_note:"الحساب يعرض الأغراض والتقويم العام فقط.",
    cwell:"أحسنت! خلّصت كل مهامك 🎉",ctitle:"مهامي اليوم",colors:"الألوان",reset:"استعادة الافتراضي",accts:"الحسابات",cur:"الحالي",switch:"تبديل",myfam:"عائلتي",warranty:"كفالة",
    nt:"الإشعارات",noreq:"لا يوجد شيء الآن",newt:"مهام مسندة لك اليوم",notif_t:"إشعارات الجوال",notif_on:"تفعيل الإشعارات على هذا الجهاز",notif_ios:"بالآيفون: لازم تكون أضفت الموقع للشاشة الرئيسية أول، وتفتحه من الأيقونة (مو من سفاري) عشان يشتغل هذا الخيار.",notif_denied:"الإذن مرفوض من إعدادات الجهاز. فعّله من إعدادات النظام.",notif_err:"ما قدرنا نفعّل الإشعارات على هذا الجهاز.",copybtn:"نسخ الرابط والكود",copied:"✓ انتسخ",invite_share_intro:"انضم لعائلتنا على تطبيق تقويم البيت",invite_share_link:"الرابط",invite_share_code:"كود الدعوة",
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
    trp:"Trips",ltrp:"Local trips",tcountries:"Countries visited",search:"Search country",
    war:"Warranties",mnt:"Maintenance",w_add:"Add warranty",m_add:"Add maintenance",item:"Item name",
    pdate:"Purchase date",dur:"Warranty (months)",rem:"Remind before (days)",price:"Price (optional)",
    ends:"Ends",days:"days",expired:"Expired",active:"Active",soon:"Soon",overdue:"Overdue",
    cat:"Category",c_car:"Car",c_home:"Home",c_ac:"AC",c_other:"Other",
    every:"Repeat every (months) — optional",last:"Last done",next:"Next",mdone:"Done now",hist:"services",
    worth:"Items value",thisyear:"This year cost",none2:"Nothing yet",del:"Delete",
    car:"Car service",home:"Home maintenance",ac:"AC maintenance",stats:"Statistics",
    wimg:"Warranty / invoice photo (optional)",wadd:"Add photo",wchg:"Change photo",close:"Close",due:"Due date",
    theme_t:"Appearance & font",th_color:"Theme (app colour)",th_mode:"Mode",m_auto:"Auto",m_light:"Light",m_dark:"Dark",fs_t:"Calendar font size",
    th_teal:"Teal (default)",th_blue:"Blue",th_green:"Green",th_purple:"Purple",th_rose:"Rose",th_orange:"Orange",th_gray:"Gray",
    perm_t:"Permissions",p_assign:"Allow assigning tasks to others",p_shared:"Allow creating shared events and notes",
    simple_t:"Simplified mode",simple_on:"Enable simplified mode",simple_note:"Only Calendar, My Tasks and Settings stay at the bottom. Other tabs move into Settings.",pins_t:"Tabs to keep at the bottom (optional)",
    kids_t:"Child mode",kid_on:"Child mode",kid_cal:"Show calendar",kid_none:"No members",
    walls_t:"Wall displays",w_new:"Add wall display",w_name:"Account name (e.g. Kitchen wall)",w_tabs:"Visible tabs",w_note:"Shows only carts and the public calendar.",
    cwell:"Great job! All tasks done 🎉",ctitle:"My tasks today",colors:"Colors",reset:"Reset",accts:"Accounts",cur:"Current",switch:"Switch",myfam:"My family",warranty:"Warranty",
    nt:"Notifications",noreq:"Nothing right now",newt:"Tasks assigned to you today",notif_t:"Push notifications",notif_on:"Enable notifications on this device",notif_ios:"On iPhone: the site must already be added to the Home Screen, and opened from that icon (not Safari), for this to work.",notif_denied:"Permission was denied in device settings. Enable it from system settings.",notif_err:"Couldn't enable notifications on this device.",copybtn:"Copy link & code",copied:"✓ Copied",invite_share_intro:"Join our family on the Household Calendar app",invite_share_link:"Link",invite_share_code:"Invite code",
  },
  hi:{app:"घर का कैलेंडर",cal:"कैलेंडर",my:"मेरे कार्य",ev:"मूल्यांकन",set:"सेटिंग्स",
    task:"कार्य",event:"कार्यक्रम",note:"नोट",add:"जोड़ें",save:"सहेजें",cancel:"रद्द करें",none:"आज कुछ नहीं है",
    title:"शीर्षक",date:"तारीख़",type:"प्रकार",vis:"गोपनीयता",v_private:"निजी (सिर्फ़ मैं)",v_family:"पूरा परिवार",
    done:"हो गया",not:"नहीं हुआ",Y:"हाँ",A:"लगभग",N:"नहीं",
    roles:{manager:"प्रबंधक",asst_manager:"सहायक प्रबंधक",member:"सदस्य",assistant:"सहायक"},
    denied:"यह भाग केवल प्रबंधक और सहायक प्रबंधक के लिए है।",adm:"प्रशासनिक मूल्यांकन (गोपनीय)",
    today:"आज",allday:"कोई निश्चित समय नहीं",time:"समय (वैकल्पिक)",
    signin:"साइन इन करें",signup:"खाता बनाएं",email:"ईमेल",pass:"पासवर्ड",
    name:"आपका नाम",noacct:"खाता नहीं है?",haveacct:"खाता है?",
    welcome:"स्वागत है",createfam:"नया परिवार बनाएं",joinfam:"आमंत्रण कोड से परिवार से जुड़ें",
    famname:"परिवार का नाम",code:"आमंत्रण कोड",invite:"किसी को आमंत्रित करें",invitegen:"आमंत्रण कोड बनाएं",
    invitenote:"यह कोड परिवार के सदस्य के साथ साझा करें — 7 दिनों के लिए वैध, एक बार उपयोग।",
    role:"भूमिका",signout:"साइन आउट करें",lang:"भाषा",loading:"लोड हो रहा है…",
    err_login:"साइन इन नहीं हो सका, अपना ईमेल और पासवर्ड जाँचें।",err_signup:"खाता नहीं बन सका।",
    err_code:"अमान्य या समाप्त कोड।",checkmail:"खाता पुष्ट करने के लिए अपना ईमेल जाँचें, फिर साइन इन करें।",
    assignedto:"किसे सौंपा गया",createdby:"द्वारा",noentries:"कोई प्रविष्टि नहीं",switchfam:"परिवार बदलें",
    cartTab:"कार्ट",c_item:"वस्तु",c_qty:"मात्रा",c_note:"नोट या लिंक (वैकल्पिक)",c_add:"कार्ट में जोड़ें",c_empty:"कार्ट खाली है",
    c_order:"ऑर्डर किया गया चिह्नित करें",c_pick:"जो मिला उसे चुनें, फिर 'ऑर्डर किया गया' दबाएँ।",c_hist:"पिछले ऑर्डर",
    c_new:"नया कार्ट",c_name:"कार्ट का नाम",c_del:"हटाएं",c_public:"सार्वजनिक (पूरा परिवार)",c_priv:"निजी",
    delfam:"यह परिवार हटाएं",delfamsure:"पुष्टि करें? इसका सारा डेटा स्थायी रूप से हटा दिया जाएगा।",myfams:"मेरे परिवार",
    trip:"यात्रा",ltrip:"स्थानीय यात्रा",countries:"देश",countries_ph:"जैसे तुर्की, जॉर्जिया",ltype:"यात्रा प्रकार",
    l_chalet:"शैले",l_camp:"कैंप",l_kashta:"कश्ता",l_other:"अन्य",to:"तक",cost:"लागत (वैकल्पिक)",pn:"लोगों की संख्या (वैकल्पिक)",
    travel:"यात्राएं और स्थानीय यात्राएं",tcount:"संख्या",tdays:"दिन",tcost:"कुल लागत",none2:"अभी तक कुछ नहीं",
    trp:"यात्राएं",ltrp:"स्थानीय यात्राएं",tcountries:"देखे गए देश",search:"देश खोजें",
    war:"वारंटी",mnt:"रखरखाव",w_add:"वारंटी जोड़ें",m_add:"रखरखाव जोड़ें",item:"वस्तु का नाम",
    pdate:"खरीद की तारीख़",dur:"वारंटी (महीने)",rem:"पहले याद दिलाएं (दिन)",price:"कीमत (वैकल्पिक)",
    ends:"समाप्त होती है",days:"दिन",expired:"समाप्त",active:"सक्रिय",soon:"जल्द",overdue:"देर से",
    cat:"श्रेणी",c_car:"कार",c_home:"घर",c_ac:"एसी",c_other:"अन्य",
    every:"हर (महीने) दोहराएं — वैकल्पिक",last:"पिछली बार",next:"अगला",mdone:"अभी हुआ",hist:"सर्विस",
    worth:"उपकरणों का मूल्य",thisyear:"इस साल की लागत",del:"हटाएं",
    car:"कार सर्विस",home:"घर का रखरखाव",ac:"एसी रखरखाव",stats:"आंकड़े",
    wimg:"वारंटी/चालान फ़ोटो (वैकल्पिक)",wadd:"फ़ोटो जोड़ें",wchg:"फ़ोटो बदलें",close:"बंद करें",due:"नियत तारीख़",
    theme_t:"रूप और फ़ॉन्ट",th_color:"थीम (ऐप का रंग)",th_mode:"मोड",m_auto:"ऑटो",m_light:"हल्का",m_dark:"गहरा",fs_t:"कैलेंडर फ़ॉन्ट आकार",
    th_teal:"टील (डिफ़ॉल्ट)",th_blue:"नीला",th_green:"हरा",th_purple:"बैंगनी",th_rose:"गुलाबी",th_orange:"नारंगी",th_gray:"स्लेटी",
    perm_t:"अनुमतियां",p_assign:"दूसरों को कार्य सौंपने की अनुमति दें",p_shared:"साझा कार्यक्रम और नोट बनाने की अनुमति दें",
    simple_t:"सरल मोड",simple_on:"सरल मोड चालू करें",simple_note:"केवल कैलेंडर, मेरे कार्य और सेटिंग्स नीचे रहेंगे। बाकी टैब सेटिंग्स में चले जाएंगे।",pins_t:"नीचे रखने के लिए टैब (वैकल्पिक)",
    kids_t:"बच्चों का मोड",kid_on:"बच्चों का मोड",kid_cal:"कैलेंडर दिखाएं",kid_none:"कोई सदस्य नहीं",
    walls_t:"दीवार डिस्प्ले",w_new:"दीवार डिस्प्ले जोड़ें",w_name:"खाते का नाम (जैसे रसोई की दीवार)",w_tabs:"दिखने वाले टैब",w_note:"केवल कार्ट और सार्वजनिक कैलेंडर दिखाता है।",
    cwell:"शाबाश! सभी कार्य पूरे हुए 🎉",ctitle:"आज के मेरे कार्य",colors:"रंग",reset:"रीसेट करें",accts:"खाते",cur:"वर्तमान",switch:"बदलें",myfam:"मेरा परिवार",warranty:"वारंटी",
  },
  fr:{app:"Calendrier familial",cal:"Calendrier",my:"Mes tâches",ev:"Évaluation",set:"Paramètres",
    task:"Tâche",event:"Événement",note:"Note",add:"Ajouter",save:"Enregistrer",cancel:"Annuler",none:"Rien ce jour-là",
    title:"Titre",date:"Date",type:"Type",vis:"Visibilité",v_private:"Privé (moi seulement)",v_family:"Toute la famille",
    done:"Fait",not:"Non fait",Y:"OUI",A:"À PEU PRÈS",N:"NON",
    roles:{manager:"Responsable",asst_manager:"Responsable adjoint",member:"Membre",assistant:"Assistant(e)"},
    denied:"Cette section est réservée au Responsable et au Responsable adjoint.",adm:"Évaluation administrative (confidentielle)",
    today:"Aujourd'hui",allday:"Sans heure précise",time:"Heure (optionnel)",
    signin:"Se connecter",signup:"Créer un compte",email:"E-mail",pass:"Mot de passe",
    name:"Votre nom",noacct:"Pas de compte ?",haveacct:"Vous avez un compte ?",
    welcome:"Bienvenue",createfam:"Créer une nouvelle famille",joinfam:"Rejoindre une famille avec un code d'invitation",
    famname:"Nom de la famille",code:"Code d'invitation",invite:"Inviter quelqu'un",invitegen:"Générer un code d'invitation",
    invitenote:"Partagez ce code avec le membre de la famille — valable 7 jours, usage unique.",
    role:"Rôle",signout:"Se déconnecter",lang:"Langue",loading:"Chargement…",
    err_login:"Connexion impossible, vérifiez votre e-mail et votre mot de passe.",err_signup:"Impossible de créer le compte.",
    err_code:"Code invalide ou expiré.",checkmail:"Vérifiez votre e-mail pour confirmer le compte, puis connectez-vous.",
    assignedto:"Assigné à",createdby:"par",noentries:"Aucune entrée",switchfam:"Changer de famille",
    cartTab:"Paniers",c_item:"Article",c_qty:"Qté",c_note:"Note ou lien (optionnel)",c_add:"Ajouter au panier",c_empty:"Le panier est vide",
    c_order:"Marquer comme commandé",c_pick:"Cochez ce que vous avez trouvé, puis appuyez sur Marquer comme commandé.",c_hist:"Commandes précédentes",
    c_new:"Nouveau panier",c_name:"Nom du panier",c_del:"Supprimer",c_public:"Public (toute la famille)",c_priv:"Privé",
    delfam:"Supprimer cette famille",delfamsure:"Confirmer ? Toutes ses données seront définitivement supprimées.",myfams:"Mes familles",
    trip:"Voyage",ltrip:"Sortie locale",countries:"Pays",countries_ph:"ex. Turquie, Géorgie",ltype:"Type de sortie",
    l_chalet:"Chalet",l_camp:"Camping",l_kashta:"Kashta",l_other:"Autre",to:"Au",cost:"Coût (optionnel)",pn:"Nombre de personnes (optionnel)",
    travel:"Voyages et sorties locales",tcount:"Nombre",tdays:"Jours",tcost:"Coût total",none2:"Rien pour l'instant",
    trp:"Voyages",ltrp:"Sorties locales",tcountries:"Pays visités",search:"Rechercher un pays",
    war:"Garanties",mnt:"Entretien",w_add:"Ajouter une garantie",m_add:"Ajouter un entretien",item:"Nom de l'article",
    pdate:"Date d'achat",dur:"Garantie (mois)",rem:"Rappel avant (jours)",price:"Prix (optionnel)",
    ends:"Se termine",days:"jours",expired:"Expirée",active:"Active",soon:"Bientôt",overdue:"En retard",
    cat:"Catégorie",c_car:"Voiture",c_home:"Maison",c_ac:"Climatisation",c_other:"Autre",
    every:"Répéter tous les (mois) — optionnel",last:"Dernière fois",next:"Prochaine",mdone:"Fait maintenant",hist:"entretiens",
    worth:"Valeur des appareils",thisyear:"Coût cette année",del:"Supprimer",
    car:"Entretien voiture",home:"Entretien maison",ac:"Entretien climatisation",stats:"Statistiques",
    wimg:"Photo de garantie / facture (optionnel)",wadd:"Ajouter une photo",wchg:"Changer la photo",close:"Fermer",due:"Échéance",
    theme_t:"Apparence et police",th_color:"Thème (couleur de l'appli)",th_mode:"Mode",m_auto:"Auto",m_light:"Clair",m_dark:"Sombre",fs_t:"Taille de police du calendrier",
    th_teal:"Sarcelle (par défaut)",th_blue:"Bleu",th_green:"Vert",th_purple:"Violet",th_rose:"Rose",th_orange:"Orange",th_gray:"Gris",
    perm_t:"Autorisations",p_assign:"Autoriser à assigner des tâches à d'autres",p_shared:"Autoriser à créer des événements et notes partagés",
    simple_t:"Mode simplifié",simple_on:"Activer le mode simplifié",simple_note:"Seuls Calendrier, Mes tâches et Paramètres restent en bas. Les autres onglets passent dans Paramètres.",pins_t:"Onglets à garder en bas (optionnel)",
    kids_t:"Mode enfant",kid_on:"Mode enfant",kid_cal:"Afficher le calendrier",kid_none:"Aucun membre",
    walls_t:"Écrans muraux",w_new:"Ajouter un écran mural",w_name:"Nom du compte (ex. Écran cuisine)",w_tabs:"Onglets visibles",w_note:"Affiche seulement les paniers et le calendrier public.",
    cwell:"Bravo ! Toutes les tâches sont faites 🎉",ctitle:"Mes tâches aujourd'hui",colors:"Couleurs",reset:"Réinitialiser",accts:"Comptes",cur:"Actuel",switch:"Changer",myfam:"Ma famille",warranty:"Garantie",
  },
  fil:{app:"Kalendaryo ng Tahanan",cal:"Kalendaryo",my:"Aking mga Gawain",ev:"Ebalwasyon",set:"Mga Setting",
    task:"Gawain",event:"Kaganapan",note:"Tala",add:"Magdagdag",save:"I-save",cancel:"Kanselahin",none:"Walang laman ngayong araw",
    title:"Pamagat",date:"Petsa",type:"Uri",vis:"Privacy",v_private:"Pribado (ako lang)",v_family:"Buong pamilya",
    done:"Tapos na",not:"Hindi pa tapos",Y:"OO",A:"HALOS",N:"HINDI",
    roles:{manager:"Tagapamahala",asst_manager:"Katuwang na Tagapamahala",member:"Miyembro",assistant:"Katulong"},
    denied:"Ang bahaging ito ay para lamang sa Tagapamahala at Katuwang na Tagapamahala.",adm:"Administratibong ebalwasyon (kumpidensyal)",
    today:"Ngayon",allday:"Walang tiyak na oras",time:"Oras (opsyonal)",
    signin:"Mag-sign in",signup:"Gumawa ng account",email:"Email",pass:"Password",
    name:"Iyong pangalan",noacct:"Walang account?",haveacct:"May account na?",
    welcome:"Maligayang pagdating",createfam:"Gumawa ng bagong pamilya",joinfam:"Sumali sa pamilya gamit ang invite code",
    famname:"Pangalan ng pamilya",code:"Invite code",invite:"Mag-imbita ng tao",invitegen:"Gumawa ng invite code",
    invitenote:"Ibahagi ang code na ito sa miyembro ng pamilya — valid sa loob ng 7 araw, minsan lang magagamit.",
    role:"Tungkulin",signout:"Mag-sign out",lang:"Wika",loading:"Naglo-load…",
    err_login:"Hindi makapag-sign in, suriin ang iyong email at password.",err_signup:"Hindi magawa ang account.",
    err_code:"Hindi valid o expired na ang code.",checkmail:"Suriin ang iyong email para kumpirmahin ang account, pagkatapos ay mag-sign in.",
    assignedto:"Inatasan kay",createdby:"ni",noentries:"Walang entry",switchfam:"Lumipat ng pamilya",
    cartTab:"Mga Cart",c_item:"Item",c_qty:"Dami",c_note:"Tala o link (opsyonal)",c_add:"Idagdag sa cart",c_empty:"Walang laman ang cart",
    c_order:"Markahan bilang na-order",c_pick:"I-check ang nakita mo, pagkatapos pindutin ang Markahan bilang na-order.",c_hist:"Mga nakaraang order",
    c_new:"Bagong cart",c_name:"Pangalan ng cart",c_del:"Tanggalin",c_public:"Pampubliko (buong pamilya)",c_priv:"Pribado",
    delfam:"Tanggalin ang pamilyang ito",delfamsure:"Kumpirmahin? Permanenteng matatanggal ang lahat ng data nito.",myfams:"Aking mga pamilya",
    trip:"Biyahe",ltrip:"Lokal na biyahe",countries:"Mga bansa",countries_ph:"hal. Turkey, Georgia",ltype:"Uri ng biyahe",
    l_chalet:"Chalet",l_camp:"Kampo",l_kashta:"Kashta",l_other:"Iba pa",to:"Hanggang",cost:"Gastos (opsyonal)",pn:"Bilang ng tao (opsyonal)",
    travel:"Mga biyahe at lokal na biyahe",tcount:"Bilang",tdays:"Araw",tcost:"Kabuuang gastos",none2:"Wala pa",
    trp:"Mga biyahe",ltrp:"Mga lokal na biyahe",tcountries:"Mga binisitang bansa",search:"Maghanap ng bansa",
    war:"Mga Warranty",mnt:"Maintenance",w_add:"Magdagdag ng warranty",m_add:"Magdagdag ng maintenance",item:"Pangalan ng item",
    pdate:"Petsa ng pagbili",dur:"Warranty (buwan)",rem:"Paalalahanan bago (araw)",price:"Presyo (opsyonal)",
    ends:"Matatapos",days:"araw",expired:"Expired",active:"Aktibo",soon:"Malapit na",overdue:"Overdue",
    cat:"Kategorya",c_car:"Sasakyan",c_home:"Bahay",c_ac:"AC",c_other:"Iba pa",
    every:"Ulitin bawat (buwan) — opsyonal",last:"Huling ginawa",next:"Susunod",mdone:"Tapos na ngayon",hist:"serbisyo",
    worth:"Halaga ng mga gamit",thisyear:"Gastos ngayong taon",del:"Tanggalin",
    car:"Serbisyo ng sasakyan",home:"Maintenance ng bahay",ac:"Maintenance ng AC",stats:"Estadistika",
    wimg:"Larawan ng warranty/resibo (opsyonal)",wadd:"Magdagdag ng larawan",wchg:"Palitan ang larawan",close:"Isara",due:"Deadline",
    theme_t:"Itsura at font",th_color:"Tema (kulay ng app)",th_mode:"Mode",m_auto:"Auto",m_light:"Maliwanag",m_dark:"Madilim",fs_t:"Laki ng font sa kalendaryo",
    th_teal:"Teal (default)",th_blue:"Asul",th_green:"Berde",th_purple:"Lila",th_rose:"Rosas",th_orange:"Kahel",th_gray:"Abo",
    perm_t:"Mga Pahintulot",p_assign:"Payagan ang pag-atas ng gawain sa iba",p_shared:"Payagan ang paggawa ng shared na kaganapan at tala",
    simple_t:"Simpleng mode",simple_on:"I-enable ang simpleng mode",simple_note:"Kalendaryo, Aking mga Gawain, at Settings lang ang mananatili sa ibaba. Ang ibang tabs ay lilipat sa Settings.",pins_t:"Mga tab na panatilihin sa ibaba (opsyonal)",
    kids_t:"Mode para sa bata",kid_on:"Mode para sa bata",kid_cal:"Ipakita ang kalendaryo",kid_none:"Walang miyembro",
    walls_t:"Wall display",w_new:"Magdagdag ng wall display",w_name:"Pangalan ng account (hal. Dingding ng kusina)",w_tabs:"Mga nakikitang tab",w_note:"Ipinapakita lang ang mga cart at pampublikong kalendaryo.",
    cwell:"Magaling! Tapos na lahat ng gawain 🎉",ctitle:"Aking mga gawain ngayon",colors:"Mga Kulay",reset:"I-reset",accts:"Mga Account",cur:"Kasalukuyan",switch:"Lumipat",myfam:"Aking pamilya",warranty:"Warranty",
  },
  id:{app:"Kalender Keluarga",cal:"Kalender",my:"Tugas Saya",ev:"Evaluasi",set:"Pengaturan",
    task:"Tugas",event:"Acara",note:"Catatan",add:"Tambah",save:"Simpan",cancel:"Batal",none:"Tidak ada apa-apa hari ini",
    title:"Judul",date:"Tanggal",type:"Jenis",vis:"Privasi",v_private:"Pribadi (hanya saya)",v_family:"Seluruh keluarga",
    done:"Selesai",not:"Belum selesai",Y:"YA",A:"KIRA-KIRA",N:"TIDAK",
    roles:{manager:"Manajer",asst_manager:"Wakil Manajer",member:"Anggota",assistant:"Asisten"},
    denied:"Bagian ini hanya untuk Manajer dan Wakil Manajer.",adm:"Evaluasi administratif (rahasia)",
    today:"Hari ini",allday:"Tanpa waktu tertentu",time:"Waktu (opsional)",
    signin:"Masuk",signup:"Buat akun",email:"Email",pass:"Kata sandi",
    name:"Nama Anda",noacct:"Belum punya akun?",haveacct:"Sudah punya akun?",
    welcome:"Selamat datang",createfam:"Buat keluarga baru",joinfam:"Gabung keluarga dengan kode undangan",
    famname:"Nama keluarga",code:"Kode undangan",invite:"Undang seseorang",invitegen:"Buat kode undangan",
    invitenote:"Bagikan kode ini ke anggota keluarga — berlaku 7 hari, sekali pakai.",
    role:"Peran",signout:"Keluar",lang:"Bahasa",loading:"Memuat…",
    err_login:"Tidak bisa masuk, periksa email dan kata sandi Anda.",err_signup:"Tidak bisa membuat akun.",
    err_code:"Kode tidak valid atau kedaluwarsa.",checkmail:"Periksa email Anda untuk konfirmasi akun, lalu masuk.",
    assignedto:"Ditugaskan ke",createdby:"oleh",noentries:"Tidak ada entri",switchfam:"Ganti keluarga",
    cartTab:"Keranjang",c_item:"Barang",c_qty:"Jml",c_note:"Catatan atau tautan (opsional)",c_add:"Tambah ke keranjang",c_empty:"Keranjang kosong",
    c_order:"Tandai sudah dipesan",c_pick:"Centang yang sudah ditemukan, lalu tekan Tandai sudah dipesan.",c_hist:"Pesanan sebelumnya",
    c_new:"Keranjang baru",c_name:"Nama keranjang",c_del:"Hapus",c_public:"Publik (seluruh keluarga)",c_priv:"Pribadi",
    delfam:"Hapus keluarga ini",delfamsure:"Konfirmasi? Semua datanya akan dihapus permanen.",myfams:"Keluarga saya",
    trip:"Perjalanan",ltrip:"Perjalanan lokal",countries:"Negara",countries_ph:"mis. Turki, Georgia",ltype:"Jenis perjalanan",
    l_chalet:"Chalet",l_camp:"Kemah",l_kashta:"Kashta",l_other:"Lainnya",to:"Sampai",cost:"Biaya (opsional)",pn:"Jumlah orang (opsional)",
    travel:"Perjalanan & perjalanan lokal",tcount:"Jumlah",tdays:"Hari",tcost:"Total biaya",none2:"Belum ada apa-apa",
    trp:"Perjalanan",ltrp:"Perjalanan lokal",tcountries:"Negara yang dikunjungi",search:"Cari negara",
    war:"Garansi",mnt:"Perawatan",w_add:"Tambah garansi",m_add:"Tambah perawatan",item:"Nama barang",
    pdate:"Tanggal pembelian",dur:"Garansi (bulan)",rem:"Ingatkan sebelum (hari)",price:"Harga (opsional)",
    ends:"Berakhir",days:"hari",expired:"Kedaluwarsa",active:"Aktif",soon:"Segera",overdue:"Terlambat",
    cat:"Kategori",c_car:"Mobil",c_home:"Rumah",c_ac:"AC",c_other:"Lainnya",
    every:"Ulangi setiap (bulan) — opsional",last:"Terakhir dilakukan",next:"Berikutnya",mdone:"Selesai sekarang",hist:"servis",
    worth:"Nilai barang",thisyear:"Biaya tahun ini",del:"Hapus",
    car:"Servis mobil",home:"Perawatan rumah",ac:"Perawatan AC",stats:"Statistik",
    wimg:"Foto garansi/faktur (opsional)",wadd:"Tambah foto",wchg:"Ganti foto",close:"Tutup",due:"Jatuh tempo",
    theme_t:"Tampilan & font",th_color:"Tema (warna aplikasi)",th_mode:"Mode",m_auto:"Otomatis",m_light:"Terang",m_dark:"Gelap",fs_t:"Ukuran font kalender",
    th_teal:"Teal (default)",th_blue:"Biru",th_green:"Hijau",th_purple:"Ungu",th_rose:"Merah muda",th_orange:"Oranye",th_gray:"Abu-abu",
    perm_t:"Izin",p_assign:"Izinkan menugaskan tugas ke orang lain",p_shared:"Izinkan membuat acara dan catatan bersama",
    simple_t:"Mode sederhana",simple_on:"Aktifkan mode sederhana",simple_note:"Hanya Kalender, Tugas Saya, dan Pengaturan yang tetap di bawah. Tab lainnya pindah ke Pengaturan.",pins_t:"Tab yang tetap di bawah (opsional)",
    kids_t:"Mode anak",kid_on:"Mode anak",kid_cal:"Tampilkan kalender",kid_none:"Tidak ada anggota",
    walls_t:"Tampilan dinding",w_new:"Tambah tampilan dinding",w_name:"Nama akun (mis. Dinding dapur)",w_tabs:"Tab yang terlihat",w_note:"Hanya menampilkan keranjang dan kalender publik.",
    cwell:"Bagus! Semua tugas selesai 🎉",ctitle:"Tugas saya hari ini",colors:"Warna",reset:"Atur ulang",accts:"Akun",cur:"Saat ini",switch:"Ganti",myfam:"Keluarga saya",warranty:"Garansi",
  },
  bn:{app:"পারিবারিক ক্যালেন্ডার",cal:"ক্যালেন্ডার",my:"আমার কাজ",ev:"মূল্যায়ন",set:"সেটিংস",
    task:"কাজ",event:"অনুষ্ঠান",note:"নোট",add:"যোগ করুন",save:"সংরক্ষণ করুন",cancel:"বাতিল",none:"আজ কিছু নেই",
    title:"শিরোনাম",date:"তারিখ",type:"ধরন",vis:"গোপনীয়তা",v_private:"ব্যক্তিগত (শুধু আমি)",v_family:"পুরো পরিবার",
    done:"সম্পন্ন",not:"সম্পন্ন হয়নি",Y:"হ্যাঁ",A:"প্রায়",N:"না",
    roles:{manager:"ম্যানেজার",asst_manager:"সহকারী ম্যানেজার",member:"সদস্য",assistant:"সহকারী"},
    denied:"এই অংশটি শুধুমাত্র ম্যানেজার ও সহকারী ম্যানেজারের জন্য।",adm:"প্রশাসনিক মূল্যায়ন (গোপনীয়)",
    today:"আজ",allday:"নির্দিষ্ট সময় নেই",time:"সময় (ঐচ্ছিক)",
    signin:"সাইন ইন করুন",signup:"অ্যাকাউন্ট তৈরি করুন",email:"ইমেইল",pass:"পাসওয়ার্ড",
    name:"আপনার নাম",noacct:"অ্যাকাউন্ট নেই?",haveacct:"অ্যাকাউন্ট আছে?",
    welcome:"স্বাগতম",createfam:"নতুন পরিবার তৈরি করুন",joinfam:"আমন্ত্রণ কোড দিয়ে পরিবারে যোগ দিন",
    famname:"পরিবারের নাম",code:"আমন্ত্রণ কোড",invite:"কাউকে আমন্ত্রণ জানান",invitegen:"আমন্ত্রণ কোড তৈরি করুন",
    invitenote:"এই কোডটি পরিবারের সদস্যের সাথে শেয়ার করুন — ৭ দিনের জন্য বৈধ, একবার ব্যবহারযোগ্য।",
    role:"ভূমিকা",signout:"সাইন আউট করুন",lang:"ভাষা",loading:"লোড হচ্ছে…",
    err_login:"সাইন ইন করা যায়নি, আপনার ইমেইল ও পাসওয়ার্ড পরীক্ষা করুন।",err_signup:"অ্যাকাউন্ট তৈরি করা যায়নি।",
    err_code:"অবৈধ বা মেয়াদোত্তীর্ণ কোড।",checkmail:"অ্যাকাউন্ট নিশ্চিত করতে আপনার ইমেইল দেখুন, তারপর সাইন ইন করুন।",
    assignedto:"কাকে দেওয়া হয়েছে",createdby:"দ্বারা",noentries:"কোনো এন্ট্রি নেই",switchfam:"পরিবার পরিবর্তন করুন",
    cartTab:"কার্ট",c_item:"আইটেম",c_qty:"পরিমাণ",c_note:"নোট বা লিংক (ঐচ্ছিক)",c_add:"কার্টে যোগ করুন",c_empty:"কার্ট খালি",
    c_order:"অর্ডার করা হয়েছে চিহ্নিত করুন",c_pick:"যা পেয়েছেন তা টিক দিন, তারপর 'অর্ডার করা হয়েছে' চাপুন।",c_hist:"পূর্ববর্তী অর্ডার",
    c_new:"নতুন কার্ট",c_name:"কার্টের নাম",c_del:"মুছুন",c_public:"সর্বজনীন (পুরো পরিবার)",c_priv:"ব্যক্তিগত",
    delfam:"এই পরিবার মুছুন",delfamsure:"নিশ্চিত করবেন? এর সমস্ত ডেটা স্থায়ীভাবে মুছে যাবে।",myfams:"আমার পরিবারসমূহ",
    trip:"ভ্রমণ",ltrip:"স্থানীয় ভ্রমণ",countries:"দেশসমূহ",countries_ph:"যেমন তুরস্ক, জর্জিয়া",ltype:"ভ্রমণের ধরন",
    l_chalet:"শ্যালে",l_camp:"ক্যাম্প",l_kashta:"কাশতা",l_other:"অন্যান্য",to:"পর্যন্ত",cost:"খরচ (ঐচ্ছিক)",pn:"মানুষের সংখ্যা (ঐচ্ছিক)",
    travel:"ভ্রমণ ও স্থানীয় ভ্রমণ",tcount:"সংখ্যা",tdays:"দিন",tcost:"মোট খরচ",none2:"এখনও কিছু নেই",
    trp:"ভ্রমণ",ltrp:"স্থানীয় ভ্রমণ",tcountries:"ভ্রমণকৃত দেশ",search:"দেশ খুঁজুন",
    war:"ওয়ারেন্টি",mnt:"রক্ষণাবেক্ষণ",w_add:"ওয়ারেন্টি যোগ করুন",m_add:"রক্ষণাবেক্ষণ যোগ করুন",item:"জিনিসের নাম",
    pdate:"কেনার তারিখ",dur:"ওয়ারেন্টি (মাস)",rem:"আগে মনে করিয়ে দিন (দিন)",price:"মূল্য (ঐচ্ছিক)",
    ends:"শেষ হবে",days:"দিন",expired:"মেয়াদোত্তীর্ণ",active:"সক্রিয়",soon:"শীঘ্রই",overdue:"বিলম্বিত",
    cat:"বিভাগ",c_car:"গাড়ি",c_home:"বাড়ি",c_ac:"এসি",c_other:"অন্যান্য",
    every:"প্রতি (মাসে) পুনরাবৃত্তি — ঐচ্ছিক",last:"শেষবার করা হয়েছে",next:"পরবর্তী",mdone:"এখন সম্পন্ন",hist:"সার্ভিস",
    worth:"যন্ত্রপাতির মূল্য",thisyear:"এই বছরের খরচ",del:"মুছুন",
    car:"গাড়ির সার্ভিস",home:"বাড়ির রক্ষণাবেক্ষণ",ac:"এসি রক্ষণাবেক্ষণ",stats:"পরিসংখ্যান",
    wimg:"ওয়ারেন্টি/চালান ছবি (ঐচ্ছিক)",wadd:"ছবি যোগ করুন",wchg:"ছবি পরিবর্তন করুন",close:"বন্ধ করুন",due:"নির্ধারিত তারিখ",
    theme_t:"চেহারা ও ফন্ট",th_color:"থিম (অ্যাপের রঙ)",th_mode:"মোড",m_auto:"স্বয়ংক্রিয়",m_light:"হালকা",m_dark:"গাঢ়",fs_t:"ক্যালেন্ডার ফন্টের আকার",
    th_teal:"টিল (ডিফল্ট)",th_blue:"নীল",th_green:"সবুজ",th_purple:"বেগুনি",th_rose:"গোলাপি",th_orange:"কমলা",th_gray:"ধূসর",
    perm_t:"অনুমতিসমূহ",p_assign:"অন্যদের কাজ দেওয়ার অনুমতি দিন",p_shared:"শেয়ার করা অনুষ্ঠান ও নোট তৈরির অনুমতি দিন",
    simple_t:"সরল মোড",simple_on:"সরল মোড চালু করুন",simple_note:"শুধু ক্যালেন্ডার, আমার কাজ ও সেটিংস নিচে থাকবে। বাকি ট্যাবগুলো সেটিংসে চলে যাবে।",pins_t:"নিচে রাখার জন্য ট্যাব (ঐচ্ছিক)",
    kids_t:"শিশু মোড",kid_on:"শিশু মোড",kid_cal:"ক্যালেন্ডার দেখান",kid_none:"কোনো সদস্য নেই",
    walls_t:"দেয়াল ডিসপ্লে",w_new:"দেয়াল ডিসপ্লে যোগ করুন",w_name:"অ্যাকাউন্টের নাম (যেমন রান্নাঘরের দেয়াল)",w_tabs:"দৃশ্যমান ট্যাব",w_note:"শুধু কার্ট ও সর্বজনীন ক্যালেন্ডার দেখায়।",
    cwell:"দারুণ! সব কাজ সম্পন্ন 🎉",ctitle:"আজকের আমার কাজ",colors:"রং",reset:"পুনরায় সেট করুন",accts:"অ্যাকাউন্টসমূহ",cur:"বর্তমান",switch:"পরিবর্তন করুন",myfam:"আমার পরিবার",warranty:"ওয়ারেন্টি",
  },
};
const LANGS = [["ar","العربية"],["en","English"],["hi","हिन्दी"],["fr","Français"],["fil","Filipino"],["id","Indonesia"],["bn","বাংলা"]];

// ---------- date helpers ------------------------------------------------------
const D = s => new Date(s+"T00:00:00");
const iso = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const add = (s,n) => { const d=D(s); d.setDate(d.getDate()+n); return iso(d); };
const TD = iso(new Date());
const LOC = { ar: "ar-u-nu-latn", en: "en-GB", hi: "hi-IN", fr: "fr-FR", fil: "fil-PH", id: "id-ID", bn: "bn-BD" };
const CC = "AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS XK YE ZA ZM ZW".split(" ");
const flag = c => String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt(0)));
const cn = (c, l) => { try { return new Intl.DisplayNames([l || S.lang], { type: "region" }).of(c); } catch (e) { return c; } };
function fd(d){ try{ return D(d).toLocaleDateString(LOC[S.lang]||"en-GB",{weekday:"long",day:"numeric",month:"long"});}catch(e){return d;} }

// ---------- theme (7 hues + light/dark/auto + calendar font size) ----------
const THM = [["teal","#0f766e"],["blue","#2563eb"],["green","#16a34a"],["purple","#7c3aed"],["rose","#e11d48"],["orange","#ea580c"],["gray","#475569"]];
function applyTheme(){
  try{
    const mm = myMembership();
    const c = (mm && mm.theme_hue) || "teal", m = (mm && mm.theme_mode) || "auto", fs = (mm && mm.calendar_font_px) || 10;
    const sys = typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches;
    const dk = m === "dark" || (m === "auto" && sys);
    const h = document.documentElement;
    h.setAttribute("data-theme", dk ? "dark" : "light");
    h.setAttribute("data-color", c);
    h.style.setProperty("--cf", fs + "px");
  }catch(e){}
}
async function setTheme(key, val){
  const mm = myMembership();
  if (!mm) return;
  mm[key] = val;
  applyTheme();
  render();
  await sb.from("memberships").update({ [key]: val }).eq("id", mm.id);
}
try{ matchMedia("(prefers-color-scheme: dark)").addEventListener("change", ()=>applyTheme()); }catch(e){}

// ---------- Push notifications --------------------------------------------
function urlBase64ToUint8Array(base64String){
  const padding = "=".repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g,"+").replace(/_/g,"/");
  const raw = atob(base64);
  return Uint8Array.from([...raw].map(c=>c.charCodeAt(0)));
}
function notifSupported(){ return "serviceWorker" in navigator && "PushManager" in window && typeof Notification !== "undefined"; }
function notifBody(){
  if (!notifSupported()) return `<p class="mu">${esc(t("notif_err"))}</p>`;
  const perm = Notification.permission;
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  let h = "";
  if (perm === "granted") h += `<div class="row"><span>✅ ${esc(t("notif_on"))}</span></div>`;
  else if (perm === "denied") h += `<p class="mu">${esc(t("notif_denied"))}</p>`;
  else h += `<button onclick="enableNotifications()">${icn("bell",16)} ${esc(t("notif_on"))}</button>`;
  if (isIOS && !isStandalone) h += `<p class="mu" style="margin-top:10px">${esc(t("notif_ios"))}</p>`;
  return h;
}
async function enableNotifications(){
  if (!notifSupported()){ alert(t("notif_err")); return; }
  try{
    const reg = await navigator.serviceWorker.register("/sw.js");
    const perm = await Notification.requestPermission();
    if (perm !== "granted"){ render(); return; }
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) });
    const j = sub.toJSON();
    const mm = myMembership();
    await sb.from("push_subscriptions").upsert({
      member_id: mm.id, family_id: S.activeFamilyId,
      endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth
    }, { onConflict: "endpoint" });
    render();
  }catch(e){ alert(t("notif_err")); }
}

function themeBody(){
  const mm = myMembership();
  const c = (mm && mm.theme_hue) || "teal", m = (mm && mm.theme_mode) || "auto", fs = (mm && mm.calendar_font_px) || 10;
  return `
  <div class="mu">${esc(t("th_color"))}</div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin:8px 0">
    ${THM.map(([id,co])=>`<button onclick="setTheme('theme_hue','${id}')" title="${esc(t('th_'+id))}" style="width:44px;height:44px;border-radius:50%;background:${co};padding:0;border:${c===id?"4px solid var(--tx)":"2px solid var(--bd)"}"></button>`).join("")}
  </div>
  <div style="font-weight:700">${esc(t("th_"+c))}</div>
  <div class="mu" style="margin-top:12px">${esc(t("th_mode"))}</div>
  <div class="sg" style="margin-top:6px">
    ${[["auto","m_auto"],["light","m_light"],["dark","m_dark"]].map(([v,l])=>`<button class="${m===v?"p":""}" onclick="setTheme('theme_mode','${v}')">${esc(t(l))}</button>`).join("")}
  </div>
  <div class="mu" style="margin-top:14px">${esc(t("fs_t"))}: <b id="fsv">${fs}</b></div>
  <input type="range" min="8" max="18" step="1" value="${fs}" style="width:100%;padding:0"
    oninput="document.documentElement.style.setProperty('--cf',this.value+'px');document.getElementById('fsv').textContent=this.value"
    onchange="setTheme('calendar_font_px',+this.value)">`;
}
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
  imgUrls: {},
  families: {},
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
  applyTheme();
  renderApp();
}
function isChild(){ const mm = myMembership(); return mm && mm.role==="child"; }
function isWall(){ const mm = myMembership(); return mm && mm.role==="wall"; }
function tabsFor(){
  const mm = myMembership();
  const D = { my:["my","checkc",t("my")], cal:["cal","cal",t("cal")], ev:["ev","eval",t("ev")], cart:["cart","cart",t("cartTab")], set:["set","set",t("set")] };
  if (isWall()) return (mm.wall_tabs && mm.wall_tabs.length ? mm.wall_tabs : ["cal"]).map(k=>D[k]);
  if (isChild()) return [D.my];
  const extra = (isAdmin() ? ["ev"] : []).concat(["cart"]);
  if (mm.simple_mode) return [D.my, D.cal].concat(extra.filter(k=>(mm.pins||[]).includes(k)).map(k=>D[k]), [D.set]);
  return [D.my, D.cal].concat(extra.map(k=>D[k]), [D.set]);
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
      <select onchange="S.lang=this.value;localStorage.setItem('hh_lang',S.lang);render()">
        ${LANGS.map(([code,label])=>`<option value="${code}" ${S.lang===code?"selected":""}>${label}</option>`).join("")}
      </select>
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
  const tabs = tabsFor();
  if (!tabs.find(x=>x[0]===S.tab) && S.tab!=="nt") S.tab = tabs[0][0];
  const nCount = isWall() ? 0 : notifCount();
  root().innerHTML = `
  <header>
    <b id="ttl">${LOGO}<span>${esc(t("app"))}</span></b>
    ${isWall() ? "" : `<button id="bell" onclick="S.tab='nt';render()" style="position:relative">${icn("bell",20)}${nCount?`<span style="position:absolute;top:-4px;inset-inline-end:-4px;background:#dc2626;color:#fff;border-radius:99px;font-size:10px;min-width:16px;height:16px;line-height:16px;text-align:center;padding:0 3px">${nCount}</span>`:""}</button>
    <select onchange="S.lang=this.value;localStorage.setItem('hh_lang',S.lang);render()">
      ${LANGS.map(([code,label])=>`<option value="${code}" ${S.lang===code?"selected":""}>${label}</option>`).join("")}
    </select>`}
  </header>
  <main id="app"></main>
  <nav>${tabs.length<2?"":tabs.map(([k,icon,label])=>`<button class="${S.tab===k?"a":""}" onclick="S.tab='${k}';render()"><span class="ni">${icn(icon,22)}</span><span>${esc(label)}</span></button>`).join("")}</nav>`;
  const app = document.getElementById("app");
  if (S.tab==="cal") app.innerHTML = viewCalendar();
  else if (S.tab==="my") app.innerHTML = isChild() ? viewChild() : viewMy();
  else if (S.tab==="cart") app.innerHTML = viewCarts();
  else if (S.tab==="ev") app.innerHTML = isAdmin() ? viewEval() : `<div class="card">${esc(t("denied"))}</div>`;
  else if (S.tab==="set") app.innerHTML = viewSettings();
  else if (S.tab==="nt") app.innerHTML = viewNotifications();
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
  const catColor = { task:TYPE_HEX.task, note:TYPE_HEX.note, event:TYPE_HEX.event, trip:TYPE_HEX.trip, local_trip:TYPE_HEX.ltrip, warranty:TYPE_HEX.warranty, maintenance:TYPE_HEX.car };
  const mmColors = (myMembership()||{}).colors || {};
  const colorFor = cat => mmColors[cat==="local_trip"?"ltrip":cat] || catColor[cat] || "var(--pr)";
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
          ${es.slice(0,3).map(e=>`<div class="it" style="--c:${colorFor(e.category)}">${esc(e.title)}</div>`).join("")}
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

// ---------- Warranties & Maintenance (Settings, admin only) -----------------
function addMonths(s,n){ const d=D(s); d.setMonth(d.getMonth()+n); return iso(d); }
function daysBetween(a,b){ return Math.round((D(b)-D(a))/86400000); }
function statColor(n,soonAt){ return n<0 ? "var(--no)" : n<=soonAt ? "var(--wa)" : "var(--ok)"; }

function warrantiesBlock(){
  const list = S.entries.filter(e=>e.category==="warranty");
  const rows = list.map(w => ({ w, ends: addMonths(w.entry_date, w.recur_months||12), n: daysBetween(TD, addMonths(w.entry_date, w.recur_months||12)) }))
    .sort((a,b)=>a.n-b.n);
  const expired = rows.filter(x=>x.n<0).length;
  const soon = rows.filter(x=>x.n>=0 && x.n<=60).length;
  const worth = list.reduce((s,w)=>s+(Number(w.cost)||0),0);
  return `<details class="acc"><summary>${icn("shield",20)}<span>${esc(t("war"))}</span></summary><div>
    <div class="sg" style="margin-bottom:10px">
      <span class="tag">${esc(t("active"))}: ${rows.length-expired}</span>
      <span class="tag">${esc(t("soon"))} (60): ${soon}</span>
      <span class="tag">${esc(t("expired"))}: ${expired}</span>
      ${worth?`<span class="tag">${esc(t("worth"))}: ${worth}</span>`:""}
    </div>
    <button class="p" onclick="openWarrantyModal()">${icn("plus",16)} ${esc(t("w_add"))}</button>
    ${rows.length ? rows.map(x => `
      <div class="row">
        <span style="display:flex;gap:8px;align-items:center">
          ${S.imgUrls[x.w.id] ? `<img src="${esc(S.imgUrls[x.w.id])}" style="width:40px;height:40px;object-fit:cover;border-radius:6px">` : ""}
          <span><b>${esc(x.w.title)}</b><div class="mu">${esc(t("ends"))} ${x.ends} · <b style="color:${statColor(x.n,60)}">${x.n<0?esc(t("expired")):x.n+" "+esc(t("days"))}</b></div></span>
        </span>
        <button onclick="deleteEntry('${x.w.id}')">${icn("trash",16)}</button>
      </div>`).join("") : `<p class="mu">${esc(t("none2"))}</p>`}
  </div></details>`;
}
function maintenanceBlock(){
  const list = S.entries.filter(e=>e.category==="maintenance");
  const nextDue = m => m.maint_due || addMonths(m.entry_date||TD, m.recur_months||0);
  const rows = list.map(m => ({ m, due: nextDue(m), n: daysBetween(TD, nextDue(m)) })).sort((a,b)=>a.n-b.n);
  const overdue = rows.filter(x=>x.n<0).length;
  const soon = rows.filter(x=>x.n>=0 && x.n<=30).length;
  const yr = TD.slice(0,4);
  const costThisYear = list.reduce((s,m)=>s+(m.maint_history||[]).filter(h=>h.d.startsWith(yr)).reduce((q,h)=>q+(Number(h.cost)||0),0),0);
  const catIcon = { car:"car", home:"bulb", ac:"snow", other:"wrench" };
  return `<details class="acc"><summary>${icn("wrench",20)}<span>${esc(t("mnt"))}</span></summary><div>
    <div class="sg" style="margin-bottom:10px">
      <span class="tag">${esc(t("mnt"))}: ${rows.length}</span>
      <span class="tag">${esc(t("overdue"))}: ${overdue}</span>
      <span class="tag">${esc(t("soon"))} (30): ${soon}</span>
      <span class="tag">${esc(t("thisyear"))}: ${costThisYear}</span>
    </div>
    <button class="p" onclick="openMaintModal()">${icn("plus",16)} ${esc(t("m_add"))}</button>
    ${rows.length ? rows.map(x => `
      <div class="row">
        <span>${icn(catIcon[x.m.maint_cat]||"wrench",16)} <b>${esc(x.m.title)}</b>
          <div class="mu">${x.m.entry_date?esc(t("last"))+" "+x.m.entry_date+" · ":""}${esc(t("next"))} ${x.due} · <b style="color:${statColor(x.n,30)}">${x.n<0?esc(t("overdue")):x.n+" "+esc(t("days"))}</b></div>
        </span>
        <span class="sg">
          <button onclick="markMaintDone('${x.m.id}')">${icn("check",16)} ${esc(t("mdone"))}</button>
          <button onclick="deleteEntry('${x.m.id}')">${icn("trash",16)}</button>
        </span>
      </div>`).join("") : `<p class="mu">${esc(t("none2"))}</p>`}
  </div></details>`;
}
function openWarrantyModal(){ S.modal = "warranty"; render(); }
function openMaintModal(){ S.modal = "maint"; render(); }
function renderWarrantyModal(){
  const el = document.createElement("div");
  el.className = "modal";
  el.innerHTML = `<div>
    <h3>${esc(t("w_add"))} <button style="margin-inline-start:auto" onclick="S.modal=null;render()">${icn("x",16)}</button></h3>
    <form id="wform">
      <label>${esc(t("item"))}</label><input name="name" required>
      <label>${esc(t("pdate"))}</label><input name="date" type="date" value="${TD}" required>
      <label>${esc(t("dur"))}</label><input name="dur" type="number" value="12">
      <label>${esc(t("rem"))}</label><input name="remd" type="number" value="30">
      <label>${esc(t("price"))}</label><input name="price" type="number" step="0.01">
      <label>${esc(t("wimg"))}</label><input name="img" type="file" accept="image/*">
      <button class="p" type="submit" style="width:100%;margin-top:14px">${esc(t("save"))}</button>
    </form>
  </div>`;
  document.body.appendChild(el);
  el.querySelector("#wform").onsubmit = onWarrantySubmit;
  el.onclick = (e)=>{ if (e.target===el){ S.modal=null; render(); } };
}
async function onWarrantySubmit(e){
  e.preventDefault();
  const f = new FormData(e.target);
  const { data: row, error } = await sb.from("entries").insert({
    family_id: S.activeFamilyId, kind: "event", category: "warranty",
    title: f.get("name"), entry_date: f.get("date"),
    recur_months: parseInt(f.get("dur"),10)||12, remind_days: parseInt(f.get("remd"),10)||30,
    cost: f.get("price") ? parseFloat(f.get("price")) : null,
    is_private: !isAdmin(), created_by: S.session.user.id
  }).select().single();
  if (error){ alert(error.message); return; }
  const file = e.target.img.files[0];
  if (file){
    const path = S.activeFamilyId + "/" + row.id + "-" + file.name;
    const { error: upErr } = await sb.storage.from("attachments").upload(path, file);
    if (!upErr) await sb.from("entries").update({ image_path: path }).eq("id", row.id);
  }
  S.modal = null;
  await loadFamilyData();
  render();
}
function renderMaintModal(){
  const el = document.createElement("div");
  el.className = "modal";
  el.innerHTML = `<div>
    <h3>${esc(t("m_add"))} <button style="margin-inline-start:auto" onclick="S.modal=null;render()">${icn("x",16)}</button></h3>
    <form id="mform">
      <label>${esc(t("item"))}</label><input name="name" required>
      <label>${esc(t("cat"))}</label>
      <select name="cat"><option value="car">${esc(t("c_car"))}</option><option value="home">${esc(t("c_home"))}</option><option value="ac">${esc(t("c_ac"))}</option><option value="other">${esc(t("c_other"))}</option></select>
      <label>${esc(t("due"))}</label><input name="due" type="date" value="${TD}">
      <label>${esc(t("every"))}</label><input name="every" type="number">
      <label>${esc(t("rem"))}</label><input name="remd" type="number" value="7">
      <button class="p" type="submit" style="width:100%;margin-top:14px">${esc(t("save"))}</button>
    </form>
  </div>`;
  document.body.appendChild(el);
  el.querySelector("#mform").onsubmit = onMaintSubmit;
  el.onclick = (e)=>{ if (e.target===el){ S.modal=null; render(); } };
}
async function onMaintSubmit(e){
  e.preventDefault();
  const f = new FormData(e.target);
  const { error } = await sb.from("entries").insert({
    family_id: S.activeFamilyId, kind: "event", category: "maintenance",
    title: f.get("name"), maint_cat: f.get("cat"), maint_due: f.get("due")||null,
    recur_months: f.get("every") ? parseInt(f.get("every"),10) : null,
    remind_days: parseInt(f.get("remd"),10)||7, entry_date: f.get("due") || TD,
    is_private: !isAdmin(), created_by: S.session.user.id
  });
  if (error){ alert(error.message); return; }
  S.modal = null;
  await loadFamilyData();
  render();
}
async function markMaintDone(id){
  const m = S.entries.find(e=>e.id===id);
  if (!m) return;
  const cost = parseFloat(prompt(t("cost")) || "0") || 0;
  const history = [...(m.maint_history||[]), { d: TD, cost }];
  const patch = { maint_history: history, entry_date: TD };
  if (m.recur_months) patch.maint_due = addMonths(TD, m.recur_months);
  await sb.from("entries").update(patch).eq("id", id);
  await loadFamilyData();
  render();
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
function acc(key, title, body){
  S.openAcc = S.openAcc || {};
  return `<details class="acc" ${S.openAcc[key]?"open":""} ontoggle="S.openAcc['${key}']=this.open"><summary>${title}</summary><div>${body}</div></details>`;
}
function viewSettings(){
  const mm = myMembership();
  let h = `
  <div class="card">
    <h3>${esc(mm.display_name)} <span class="tag">${esc(t("roles")[mm.role]||mm.role)}</span></h3>
    ${S.memberships.length>1 ? `<label>${esc(t("switchfam"))}</label>
      <select onchange="switchFamily(this.value)">
        ${S.memberships.map(m=>`<option value="${m.family_id}" ${m.family_id===S.activeFamilyId?"selected":""}>${esc(m.display_name)} — ${esc(t("roles")[m.role]||m.role)}</option>`).join("")}
      </select>` : ""}
    <button style="margin-top:14px" onclick="signOut()">${icn("lock",16)} ${esc(t("signout"))}</button>
  </div>`;
  h += acc("notif", icn("bell",20)+"<span>"+esc(t("notif_t"))+"</span>", notifBody());
  h += acc("simple", icn("type",20)+"<span>"+esc(t("simple_t"))+"</span>", simpleBody(mm));
  if (isAdmin()){
    h += acc("perm", icn("key",20)+"<span>"+esc(t("perm_t"))+"</span>", permBody());
    h += acc("kids", icn("smile",20)+"<span>"+esc(t("kids_t"))+"</span>", kidsBody());
    h += acc("walls", icn("monitor",20)+"<span>"+esc(t("walls_t"))+"</span>", wallsBody());
  }
  h += acc("theme", icn("palette",20)+"<span>"+esc(t("theme_t"))+"</span>", themeBody());
  h += acc("col", icn("palette",20)+"<span>"+esc(t("colors"))+"</span>", colorBody());
  h += travelSection();
  if (isAdmin()) h += warrantiesBlock() + maintenanceBlock();
  if (isAdmin()){
    h += `<div class="card"><h3>${esc(t("myfams"))}</h3>
    ${S.memberships.filter(m=>m.role==="manager").map(m=>`
      <div class="row"><span>${esc(m.display_name)}</span>
        <button onclick="deleteFamily('${m.family_id}')">${icn("trash",16)} ${esc(t("delfam"))}</button>
      </div>`).join("")}
    </div>
    <div class="card" id="invitecard"><h3>${esc(t("invite"))}</h3>
      <label>${esc(t("role"))}</label>
      <select id="inviterole">
        <option value="member">${esc(t("roles")["member"])}</option>
        <option value="assistant">${esc(t("roles")["assistant"])}</option>
        <option value="asst_manager">${esc(t("roles")["asst_manager"])}</option>
      </select>
      <button class="p" style="margin-top:8px" onclick="genInvite(document.getElementById('inviterole').value,'invcode')">${icn("key",16)} ${esc(t("invitegen"))}</button>
      <p class="mu">${esc(t("invitenote"))}</p>
      <div id="invcode"></div>
    </div>`;
  }
  return h;
}
async function genInvite(role, targetId){
  const { data, error } = await sb.rpc("create_invite", { p_family_id: S.activeFamilyId, p_role: role||"member" });
  if (error){ alert(error.message); return; }
  const id = targetId || "invcode";
  const link = location.origin + "/";
  const shareText = `${t("invite_share_intro")}\n${t("invite_share_link")}: ${link}\n${t("invite_share_code")}: ${data}`;
  document.getElementById(id).innerHTML = `<div class="card">
    <p style="font-size:22px;letter-spacing:3px;text-align:center;margin:0 0 6px">${esc(data)}</p>
    <p class="mu" style="text-align:center;word-break:break-all;margin:0 0 10px">${esc(link)}</p>
    <button class="p" style="width:100%" data-share="${esc(shareText)}" onclick="copyInviteText(this)">${icn("copy",16)} ${esc(t("copybtn"))}</button>
  </div>`;
}
async function copyInviteText(btn){
  const text = btn.dataset.share;
  try{
    await navigator.clipboard.writeText(text);
  }catch(e){ alert(text); return; }
  const orig = btn.innerHTML;
  btn.innerHTML = esc(t("copied"));
  setTimeout(()=>{ btn.innerHTML = orig; }, 1800);
}

// ---------- Simplified mode --------------------------------------------------
function simpleBody(mm){
  const extra = (isAdmin()?["ev"]:[]).concat(["cart"]);
  return `<label style="display:block;color:var(--tx)"><input type="checkbox" style="width:auto" ${mm.simple_mode?"checked":""} onchange="setSimple(this.checked)"> ${esc(t("simple_on"))}</label>
  <p class="mu">${esc(t("simple_note"))}</p>
  ${mm.simple_mode ? `<div class="mu">${esc(t("pins_t"))}</div>` + extra.map(k=>`<label style="display:block;color:var(--tx)"><input type="checkbox" style="width:auto" ${(mm.pins||[]).includes(k)?"checked":""} onchange="setPin('${k}',this.checked)"> ${esc(t(k==="ev"?"ev":"cartTab"))}</label>`).join("") : ""}`;
}
async function setSimple(on){
  const mm = myMembership(); mm.simple_mode = on; if (on) mm.pins = mm.pins||[];
  render();
  await sb.from("memberships").update({ simple_mode: on }).eq("id", mm.id);
}
async function setPin(k, on){
  const mm = myMembership();
  const a = (mm.pins||[]).filter(x=>x!==k);
  if (on) a.push(k);
  mm.pins = a;
  render();
  await sb.from("memberships").update({ pins: a }).eq("id", mm.id);
}

// ---------- Permissions (manager only) ---------------------------------------
function permBody(){
  const fam = S.families && S.families[S.activeFamilyId];
  const perm = (fam && fam.permissions) || { assign:{}, shared:{} };
  const roleLabel = r => (t("roles")||{})[r] || r;
  return ["member","assistant"].map(r => `
    <div class="row"><b>${esc(roleLabel(r))}</b>
      <span>
        <label style="display:block;color:var(--tx)"><input type="checkbox" style="width:auto" ${perm.assign && perm.assign[r]?"checked":""} onchange="setPerm('assign','${r}',this.checked)"> ${esc(t("p_assign"))}</label>
        <label style="display:block;color:var(--tx)"><input type="checkbox" style="width:auto" ${perm.shared && perm.shared[r]?"checked":""} onchange="setPerm('shared','${r}',this.checked)"> ${esc(t("p_shared"))}</label>
      </span>
    </div>`).join("");
}
async function setPerm(kind, role, on){
  S.families = S.families || {};
  const fam = S.families[S.activeFamilyId] = S.families[S.activeFamilyId] || { permissions: { assign:{}, shared:{} } };
  fam.permissions[kind] = fam.permissions[kind] || {};
  fam.permissions[kind][role] = on;
  render();
  await sb.from("families").update({ permissions: fam.permissions }).eq("id", S.activeFamilyId);
}
function canAssignRole(role){ return isAdmin() || !!((S.families&&S.families[S.activeFamilyId]&&S.families[S.activeFamilyId].permissions.assign)||{})[role]; }
function canSharedRole(role){ return isAdmin() || !!((S.families&&S.families[S.activeFamilyId]&&S.families[S.activeFamilyId].permissions.shared)||{})[role]; }

// ---------- Child mode (manager only toggles which members are kids) --------
function kidsBody(){
  const ms = S.members.filter(m=>m.role==="member"||m.role==="assistant"||m.role==="child");
  if (!ms.length) return `<p class="mu">${esc(t("kid_none"))}</p>`;
  return ms.map(m => `
    <div class="row"><b>${esc(m.display_name)}</b>
      <span>
        <label style="display:inline;color:var(--tx)"><input type="checkbox" style="width:auto" ${m.role==="child"?"checked":""} onchange="setKid('${m.id}',this.checked)"> ${esc(t("kid_on"))}</label>
        ${m.role==="child" ? ` <label style="display:inline;color:var(--tx)"><input type="checkbox" style="width:auto" ${m.child_cal?"checked":""} onchange="setKidCal('${m.id}',this.checked)"> ${esc(t("kid_cal"))}</label>` : ""}
      </span>
    </div>`).join("");
}
async function setKid(memberId, on){
  const m = S.members.find(x=>x.id===memberId);
  const prevRole = m.role_before_child || m.role;
  m.role = on ? "child" : (m.role_before_child || "member");
  if (on) m.role_before_child = prevRole;
  render();
  await sb.from("memberships").update({ role: m.role }).eq("id", memberId);
}
async function setKidCal(memberId, on){
  const m = S.members.find(x=>x.id===memberId);
  m.child_cal = on;
  render();
  await sb.from("memberships").update({ child_cal: on }).eq("id", memberId);
}
function viewChild(){
  const mm = myMembership();
  const today = S.entries.filter(e => (e.assigned_to||[]).includes(mm.id) && e.entry_date===TD);
  const isDone = e => (S.completions||[]).some(c=>c.entry_id===e.id && c.member_id===mm.id && c.occurrence_date===TD && c.done);
  const done = today.filter(isDone);
  let h = `<h2 style="margin:6px 0">${esc(t("ctitle"))}</h2>
  <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:14px">${today.map(e=>`<span class="ks ${isDone(e)?"on":""}">${icn("star",30)}</span>`).join("")}</div>`;
  if (today.length && done.length===today.length) h += `<div class="card" style="text-align:center;font-size:20px">${esc(t("cwell"))}</div>`;
  h += today.length ? `<div class="kid">${today.map(e=>`
    <div class="kc ${isDone(e)?"dn":""}" onclick="toggleDone('${e.id}',${!isDone(e)})">
      <div class="ic">🙂</div>
      <div style="font-size:18px;font-weight:700;margin:6px 0">${esc(e.title)}</div>
      <div class="ck">${isDone(e)?icn("check",28):icn("circle",28)}</div>
    </div>`).join("")}</div>` : `<p class="mu">${esc(t("none"))}</p>`;
  return h;
}

// ---------- Notifications (bell) ----------------------------------------------
function myNotifications(){
  const mm = myMembership();
  const items = [];
  if (!isChild()){
    S.entries.filter(e => (e.assigned_to||[]).includes(mm.id) && e.entry_date===TD).forEach(e => {
      const done = (S.completions||[]).some(c=>c.entry_id===e.id && c.member_id===mm.id && c.occurrence_date===TD && c.done);
      if (!done) items.push({ kind:"task", icon:"checkc", text: e.title });
    });
  }
  if (isAdmin()){
    S.entries.filter(e=>e.category==="warranty").forEach(w=>{
      const end = addMonths(w.entry_date, w.recur_months||12), n = daysBetween(TD, end);
      if (n>=0 && n<=(w.remind_days||30)) items.push({ kind:"warranty", icon:"shield", text: `${w.title} — ${t("ends")} ${end}` });
    });
    S.entries.filter(e=>e.category==="maintenance").forEach(m=>{
      const due = m.maint_due || addMonths(m.entry_date||TD, m.recur_months||0), n = daysBetween(TD, due);
      if (n<=(m.remind_days||7)) items.push({ kind:"maint", icon:"wrench", text: `${m.title} — ${t("due")} ${due}` });
    });
  }
  (S.cartItems||[]).filter(i=>i.ordered && i.ordered_at && daysBetween(i.ordered_at.slice(0,10), TD)<=3).forEach(i=>{
    const cart = S.carts.find(c=>c.id===i.cart_id);
    if (cart && (isAdmin() || cart.is_public || (cart.participants||[]).includes(mm.id)))
      items.push({ kind:"order", icon:"box", text: `${cart.name}: ${t("c_item")} ${i.label}` });
  });
  return items;
}
function notifCount(){ try{ return myNotifications().length; }catch(e){ return 0; } }
function viewNotifications(){
  const items = myNotifications();
  return `<div class="card"><h3>${icn("bell",18)} ${esc(t("nt"))}</h3>
    ${items.length ? items.map(n=>`<div class="row"><div>${icn(n.icon,16)} ${esc(n.text)}</div></div>`).join("") : `<p class="mu">${esc(t("noreq"))}</p>`}
  </div>`;
}

// ---------- Per-type colors ---------------------------------------------------
const TYPE_HEX = { task:"#0f766e", note:"#a16207", event:"#2563eb", trip:"#0891b2", ltrip:"#16a34a", car:"#dc2626", home:"#ca8a04", ac:"#0ea5e9", warranty:"#b45309" };
function colorBody(){
  const mm = myMembership();
  const c = mm.colors || {};
  return `<div style="text-align:end"><button onclick="resetColors()">${esc(t("reset"))}</button></div>` +
    Object.keys(TYPE_HEX).map(k => `
    <div class="row"><span><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${c[k]||TYPE_HEX[k]}"></span> ${esc(t(k))}</span>
      <input type="color" value="${c[k]||TYPE_HEX[k]}" onchange="setCol('${k}',this.value)" style="padding:0;width:44px;height:30px"></div>`).join("");
}
async function setCol(key, val){
  const mm = myMembership();
  mm.colors = mm.colors || {};
  mm.colors[key] = val;
  render();
  await sb.from("memberships").update({ colors: mm.colors }).eq("id", mm.id);
}
async function resetColors(){
  const mm = myMembership();
  mm.colors = {};
  render();
  await sb.from("memberships").update({ colors: {} }).eq("id", mm.id);
}

// ---------- Wall display accounts (manager only) ------------------------------
function wallsBody(){
  const ws = S.members.filter(m=>m.role==="wall");
  return `<p class="mu">${esc(t("w_note"))}</p>` +
    ws.map(x => `<div class="row"><b>${icn("monitor",16)} ${esc(x.display_name)}</b>
      <span>
        ${["cal","cart"].map(k=>`<label style="display:inline;color:var(--tx)"><input type="checkbox" style="width:auto" ${(x.wall_tabs||[]).includes(k)?"checked":""} onchange="setWallTab('${x.id}','${k}',this.checked)"> ${esc(t(k==="cal"?"cal":"cartTab"))}</label>`).join(" ")}
        <button onclick="delWall('${x.id}')">${icn("x",16)}</button>
      </span>
    </div>`).join("") +
    `<div class="card" style="padding:8px 0">
      <h3>${esc(t("w_new"))}</h3>
      <p class="mu">${esc(t("invitenote"))}</p>
      <button class="p" onclick="genInvite('wall','wallinvcode')">${icn("plus",16)} ${esc(t("w_new"))}</button>
      <div id="wallinvcode"></div>
    </div>`;
}
async function setWallTab(memberId, k, on){
  const m = S.members.find(x=>x.id===memberId);
  const a = (m.wall_tabs||[]).filter(x=>x!==k);
  if (on) a.push(k);
  m.wall_tabs = a.length ? a : ["cal"];
  render();
  await sb.from("memberships").update({ wall_tabs: m.wall_tabs }).eq("id", memberId);
}
async function delWall(memberId){
  if (!confirm(t("del"))) return;
  const { error } = await sb.from("memberships").delete().eq("id", memberId);
  if (error){ alert(error.message); return; }
  await loadFamilyData(); render();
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
  if (S.modal === "warranty") return renderWarrantyModal();
  if (S.modal === "maint") return renderMaintModal();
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
        <label>${esc(t("countries"))} <span id="cc">0</span></label>
        <input placeholder="${esc(t("search"))}" oninput="fcountry(this.value)">
        <div style="max-height:200px;overflow:auto;border:1px solid var(--bd);border-radius:8px;margin-top:4px">
          ${[...CC].map(c=>({c,n:cn(c)})).sort((a,b)=>a.n.localeCompare(b.n,S.lang))
            .map(r=>`<label class="cr" data-s="${esc((cn(r.c,'ar')+' '+cn(r.c,'en')).toLowerCase())}" style="display:flex;gap:8px;align-items:center;padding:4px 8px;margin:0;color:var(--tx);font-size:14px">
              <input type="checkbox" class="f_c" value="${r.c}" style="width:auto" onchange="ccount()"><span>${flag(r.c)}</span>${esc(r.n)}
            </label>`).join("")}
        </div>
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
      ${(isAdmin()||canSharedRole(myMembership().role)) ? `<label>${esc(t("vis"))}</label>
      <select name="vis"><option value="private">${esc(t("v_private"))}</option><option value="family" selected>${esc(t("v_family"))}</option></select>` : ""}
      ${(isAdmin()||canAssignRole(myMembership().role)) ? `<label>${esc(t("assignedto"))}</label>
      <select name="assign" multiple size="4">${S.members.map(m=>`<option value="${m.id}">${esc(m.display_name)}</option>`).join("")}</select>` : ""}
      <button class="p" type="submit" style="width:100%;margin-top:14px">${esc(t("save"))}</button>
    </form>
  </div>`;
  document.body.appendChild(el);
  el.querySelector("#addform").onsubmit = onAddSubmit;
  el.onclick = (e)=>{ if (e.target===el){ S.modal=null; render(); } };
}
function fcountry(v){ v=v.toLowerCase(); document.querySelectorAll(".cr").forEach(e=>e.style.display=e.dataset.s.includes(v)?"flex":"none"); }
function ccount(){ const el=document.getElementById("cc"); if(el) el.textContent=document.querySelectorAll(".f_c:checked").length; }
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
  const mmRole = myMembership().role;
  const canAssign = isAdmin() || canAssignRole(mmRole);
  const canShared = isAdmin() || canSharedRole(mmRole);
  const assigned = canAssign ? Array.from(e.target.assign?.selectedOptions||[]).map(o=>o.value) : [];
  const isPrivate = canShared ? (f.get("vis")==="private") : true;
  const row = {
    family_id: S.activeFamilyId, kind: (cat==="trip"||cat==="local_trip") ? "event" : cat, category: cat,
    entry_date: f.get("date"), is_private: isPrivate, assigned_to: assigned, created_by: S.session.user.id
  };
  if (cat === "trip"){
    const codes = Array.from(e.target.querySelectorAll(".f_c:checked")).map(x=>x.value);
    const names = codes.map(code => flag(code) + " " + cn(code));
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
  const [{data: members}, {data: entries}, {data: completions}, {data: carts}, {data: fam}] = await Promise.all([
    sb.from("memberships").select("*").eq("family_id", S.activeFamilyId),
    sb.from("entries").select("*").eq("family_id", S.activeFamilyId),
    sb.from("completions").select("*"),
    sb.from("carts").select("*").eq("family_id", S.activeFamilyId).eq("archived", false),
    sb.from("families").select("*").eq("id", S.activeFamilyId).single(),
  ]);
  S.members = members || [];
  S.entries = (entries || []).map(e => ({...e, assigned_to: e.assigned_to||[]}));
  S.completions = completions || [];
  S.carts = carts || [];
  S.families = S.families || {};
  if (fam) S.families[S.activeFamilyId] = fam;
  if (S.carts.length){
    const { data: items } = await sb.from("cart_items").select("*").in("cart_id", S.carts.map(c=>c.id));
    S.cartItems = items || [];
  } else S.cartItems = [];
  if (isAdmin()){
    const { data: evals } = await sb.from("evaluations").select("*").eq("family_id", S.activeFamilyId);
    S.evaluations = evals || [];
  }
  const withImg = S.entries.filter(e=>e.category==="warranty" && e.image_path && !S.imgUrls[e.id]);
  for (const e of withImg){
    const { data } = await sb.storage.from("attachments").createSignedUrl(e.image_path, 3600);
    if (data) { S.imgUrls[e.id] = data.signedUrl; }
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
