// נתוני דמו ראשוניים – נטענים בפעם הראשונה בלבד, אחר כך הכל נשמר ב-localStorage
window.MEROM_CATEGORIES = [
  { id: 'food', name: 'אוכל ומסעדות', emoji: '🍕' },
  { id: 'beauty', name: 'יופי וטיפוח', emoji: '💅' },
  { id: 'fashion', name: 'אופנה', emoji: '👗' },
  { id: 'home', name: 'בית ועיצוב', emoji: '🛋️' },
  { id: 'fitness', name: 'כושר ובריאות', emoji: '💪' },
  { id: 'services', name: 'שירותים מקצועיים', emoji: '🛠️' },
  { id: 'events', name: 'אירועים', emoji: '🎉' },
  { id: 'tech', name: 'טכנולוגיה', emoji: '💻' },
  { id: 'other', name: 'אחר', emoji: '✨' },
];

window.MEROM_SEED = {
  businesses: [
    { id: 'b1', name: 'מאפיית השכונה', handle: 'hashchuna_bakery', category: 'food', city: 'תל אביב', bio: 'לחם מחמצת, מאפים טריים כל בוקר מ-6:00 🥐\nמשלוחים בכל העיר.', phone: '0501234567', hours: 'א׳–ו׳ 06:00–15:00', avatar: '🥖', color: ['#f6d365', '#fda085'], verified: true },
    { id: 'b2', name: 'סטודיו נועה ציפורניים', handle: 'noa_nails', category: 'beauty', city: 'חיפה', bio: 'בניית ציפורניים, לק ג׳ל ועיצובים בהתאמה אישית 💖\nתורים בוואטסאפ.', phone: '0529876543', hours: 'א׳–ה׳ 10:00–20:00', avatar: '💅', color: ['#f093fb', '#f5576c'], verified: false },
    { id: 'b3', name: 'נגריית עץ ושורש', handle: 'etz_veshoresh', category: 'home', city: 'מושב בית שערים', bio: 'רהיטי עץ מלא בעבודת יד. שולחנות, ספריות ומטבחים בהזמנה 🪵', phone: '0545551122', hours: 'א׳–ה׳ 08:00–17:00', avatar: '🪚', color: ['#c79081', '#dfa579'], verified: true },
    { id: 'b4', name: 'FitZone חדר כושר', handle: 'fitzone_il', category: 'fitness', city: 'ראשון לציון', bio: 'אימונים אישיים וקבוצתיים. שיעור ניסיון ראשון חינם! 🏋️', phone: '0533334455', hours: 'פתוח 24/7', avatar: '🏋️', color: ['#43e97b', '#38f9d7'], verified: false },
    { id: 'b5', name: 'בוטיק לילך', handle: 'lilach_boutique', category: 'fashion', city: 'ירושלים', bio: 'אופנת נשים מעוצבת, קולקציות חדשות כל חודש 👗', phone: '0527778899', hours: 'א׳–ה׳ 10:00–19:00, ו׳ 9:00–14:00', avatar: '👠', color: ['#a18cd1', '#fbc2eb'], verified: true },
    { id: 'b6', name: 'דני חשמלאי מוסמך', handle: 'dani_electric', category: 'services', city: 'באר שבע', bio: 'עבודות חשמל, תיקונים, הסמכה ובדיקות. זמינות מהירה ⚡', phone: '0501112233', hours: 'א׳–ו׳ 07:00–19:00', avatar: '⚡', color: ['#30cfd0', '#330867'], verified: false },
  ],
  posts: [
    { id: 'p1', businessId: 'b1', art: { emoji: '🥐', bg: ['#f6d365', '#fda085'], title: 'קרואסון חמאה' }, caption: 'יצאו עכשיו מהתנור! קרואסוני חמאה צרפתית אמיתית 🧈\nמגיעים מוקדם – נגמרים מהר 😉', price: '12 ₪', likes: 128, tags: ['מאפים', 'בוקר'], createdAt: Date.now() - 1000 * 60 * 40, comments: [{ user: 'רונית', text: 'הכי טעים בעיר!!' }, { user: 'אבי', text: 'יש גם ללא גלוטן?' }] },
    { id: 'p2', businessId: 'b2', art: { emoji: '💖', bg: ['#f093fb', '#f5576c'], title: 'עיצוב החודש' }, caption: 'עיצוב פרחוני לחורף 🌸 מבצע: לק ג׳ל + עיצוב ב-120 ₪ במקום 150 ₪ עד סוף החודש!', price: '120 ₪', likes: 342, tags: ['מבצע', 'ציפורניים'], createdAt: Date.now() - 1000 * 60 * 60 * 3, comments: [{ user: 'שירן', text: 'מהמם 😍 שלחתי הודעה' }] },
    { id: 'p3', businessId: 'b3', art: { emoji: '🪵', bg: ['#c79081', '#dfa579'], title: 'שולחן אלון מלא' }, caption: 'שולחן אוכל מעץ אלון מלא, 2.2 מטר, גימור שמן טבעי. מוכן לאיסוף 🙌', price: 'בהתאמה אישית', likes: 89, tags: ['רהיטים', 'עבודת יד'], createdAt: Date.now() - 1000 * 60 * 60 * 9, comments: [] },
    { id: 'p4', businessId: 'b4', art: { emoji: '🔥', bg: ['#43e97b', '#38f9d7'], title: 'אתגר 30 יום' }, caption: 'מתחילים אתגר 30 יום ב-1 לחודש! תוכנית אימונים + ליווי תזונתי. מקומות מוגבלים 💪', price: '299 ₪', likes: 210, tags: ['כושר', 'אתגר'], createdAt: Date.now() - 1000 * 60 * 60 * 20, comments: [{ user: 'מורן', text: 'אני בפנים!' }] },
    { id: 'p5', businessId: 'b5', art: { emoji: '🧥', bg: ['#a18cd1', '#fbc2eb'], title: 'קולקציית חורף' }, caption: 'קולקציית החורף הגיעה ❄️ מעילי צמר, סריגים ושמלות ערב. בואו למדוד!', price: 'החל מ-189 ₪', likes: 415, tags: ['חורף', 'קולקציה'], createdAt: Date.now() - 1000 * 60 * 60 * 30, comments: [] },
    { id: 'p6', businessId: 'b6', art: { emoji: '💡', bg: ['#30cfd0', '#330867'], title: 'טיפ בטיחות' }, caption: 'טיפ: אם הפחת קופץ שוב ושוב – אל תתעלמו! זה סימן לעומס או תקלה בקו. צריכים בדיקה? דברו איתי ⚡', price: '', likes: 57, tags: ['טיפים', 'בטיחות'], createdAt: Date.now() - 1000 * 60 * 60 * 48, comments: [] },
    { id: 'p7', businessId: 'b1', art: { emoji: '🍞', bg: ['#ffecd2', '#fcb69f'], title: 'מחמצת שיפון' }, caption: 'לחם שיפון מחמצת 48 שעות התפחה. טעם עמוק וקראסט פריך 🤤', price: '28 ₪', likes: 76, tags: ['לחם', 'מחמצת'], createdAt: Date.now() - 1000 * 60 * 60 * 52, comments: [] },
    { id: 'p8', businessId: 'b2', art: { emoji: '✨', bg: ['#fccb90', '#d57eeb'], title: 'לפני ואחרי' }, caption: 'לפני ואחרי – בניית ציפורניים טבעית ועדינה ✨', price: '', likes: 198, tags: ['לפני_אחרי'], createdAt: Date.now() - 1000 * 60 * 60 * 70, comments: [] },
    { id: 'p9', businessId: 'b3', art: { emoji: '📚', bg: ['#d4a373', '#7f5539'], title: 'ספרייה בנישה' }, caption: 'ספרייה מותאמת לנישה בסלון, עץ אגוז אמריקאי 📚', price: '', likes: 134, tags: ['ספרייה', 'עיצוב'], createdAt: Date.now() - 1000 * 60 * 60 * 96, comments: [] },
  ],
  stories: ['b2', 'b4', 'b5', 'b1'],
};
