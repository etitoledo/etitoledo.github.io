// מבנה המערכת. הפורמט המלא: library/blueprint-format.md (בכישור lazy-app)
window.BLUEPRINT = {
  id: 'eti-workshop-signups',
  name: 'רישום לסדנאות · אתי טולדו',
  purpose: 'כל מי שמתעניינת, כל מי שנרשמה וכל מחזור של סדנה, במקום אחד: למי לחזור היום, מי עוד לא שילמה, וכמה מקומות נשארו.',
  owner: 'אתי',
  style: 'warm-cream',
  styleOptions: ['warm-cream', 'soft-air', 'bold-dark'],
  brand: { accent: '#D3468A', logo: '' },
  styleAccents: { 'warm-cream': '#D3468A', 'soft-air': '#D3468A', 'bold-dark': '#D3468A' },
  cover: '',

  roles: [
    { id: 'owner', label: 'אתי', can: 'רואה, מוסיפה ועורכת הכל, מהמחשב ומהפלאפון' }
  ],

  tables: [
    {
      id: 'leads', label: 'מתעניינות', item: 'מתעניינת', icon: 'users', gender: 'f',
      title: 'name', subtitle: 'workshop', status: 'status', date: 'followup',
      board: true,
      convert: { when: 'נרשמה', to: 'signups', link: 'lead', map: { name: 'name', phone: 'phone', workshop: 'workshop', city: 'city', notes: 'notes' }, set: { status: 'נרשמה, לא שילמה' }, dateField: 'signed_on' },
      waText: 'היי {name}, כאן אתי טולדו. רציתי לחזור אלייך לגבי הסדנה. מתי נוח לך לדבר?',
      fields: [
        { id: 'name', label: 'שם', type: 'text', required: true },
        { id: 'phone', label: 'טלפון', type: 'phone', required: true },
        { id: 'workshop', label: 'מתעניינת בסדנה', type: 'relation', table: 'workshops' },
        { id: 'status', label: 'שלב', type: 'status', options: [
          { v: 'חדשה', color: 'red' },
          { v: 'לחזור אליה', color: 'orange' },
          { v: 'דיברנו, חושבת', color: 'yellow' },
          { v: 'נרשמה', color: 'green', done: true },
          { v: 'לא רלוונטי', color: 'gray', done: true }
        ] },
        { id: 'followup', label: 'מתי לחזור אליה', type: 'date' },
        { id: 'source', label: 'הגיעה מ', type: 'select', options: ['האתר', 'וואטסאפ', 'קהילת הוואטסאפ', 'פייסבוק', 'אינסטגרם', 'המלצה', 'הרצאה'] },
        { id: 'city', label: 'עיר', type: 'text' },
        { id: 'notes', label: 'מה סיפרה, על מה דיברנו', type: 'longtext' }
      ]
    },
    {
      id: 'signups', label: 'נרשמות', item: 'נרשמת', icon: 'star', gender: 'f',
      title: 'name', subtitle: 'workshop', status: 'status', date: 'signed_on', money: 'paid',
      board: true,
      waText: 'היי {name}, כאן אתי טולדו. שמחה שנרשמת לסדנה! ',
      fields: [
        { id: 'name', label: 'שם', type: 'text', required: true },
        { id: 'phone', label: 'טלפון', type: 'phone', required: true },
        { id: 'workshop', label: 'סדנה', type: 'relation', table: 'workshops', required: true },
        { id: 'status', label: 'תשלום', type: 'status', options: [
          { v: 'נרשמה, לא שילמה', color: 'red' },
          { v: 'שילמה חלק', color: 'yellow' },
          { v: 'שילמה', color: 'green', done: true },
          { v: 'ביטלה', color: 'gray', done: true }
        ] },
        { id: 'paid', label: 'כמה שילמה', type: 'money' },
        { id: 'method', label: 'איך שילמה', type: 'select', options: ['ביט', 'פייבוקס', 'העברה בנקאית', 'מזומן', 'אשראי'] },
        { id: 'signed_on', label: 'תאריך הרשמה', type: 'date' },
        { id: 'email', label: 'מייל', type: 'email' },
        { id: 'city', label: 'עיר', type: 'text' },
        { id: 'kids', label: 'ילדים וגילאים', type: 'text' },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    },
    {
      id: 'workshops', label: 'סדנאות', item: 'סדנה', icon: 'calendar', gender: 'f',
      title: 'name', subtitle: 'place', status: 'status', date: 'start', money: 'price',
      capacity: { field: 'capacity', table: 'signups', via: 'workshop', skip: ['ביטלה'] },
      fields: [
        { id: 'name', label: 'שם הסדנה', type: 'text', required: true },
        { id: 'kind', label: 'סוג', type: 'select', options: ['סדנת בסיס (5 מפגשים)', 'סדנה מלאה (10 מפגשים)', 'סדנת גבולות', 'מיקום במשפחה ומריבות בין אחים', 'הכנה לכיתה א׳', 'גיל ההתבגרות', 'הרצאה', 'אחר'] },
        { id: 'status', label: 'מצב', type: 'status', options: [
          { v: 'פתוחה להרשמה', color: 'blue' },
          { v: 'מלאה', color: 'orange' },
          { v: 'מתקיימת עכשיו', color: 'green' },
          { v: 'הסתיימה', color: 'gray', done: true },
          { v: 'בוטלה', color: 'gray', done: true }
        ] },
        { id: 'place', label: 'איפה', type: 'text' },
        { id: 'mode', label: 'פרונטלי או זום', type: 'select', options: ['פרונטלי', 'זום'] },
        { id: 'start', label: 'מפגש ראשון', type: 'datetime' },
        { id: 'when', label: 'יום ושעה קבועים', type: 'text' },
        { id: 'capacity', label: 'כמה מקומות', type: 'number' },
        { id: 'price', label: 'מחיר', type: 'money' },
        { id: 'wa_group', label: 'קישור לקבוצת הוואטסאפ', type: 'text' },
        { id: 'notes', label: 'הערות', type: 'longtext' }
      ]
    }
  ],

  dashboard: {
    kpis: [
      { label: 'לחזור אליהן היום', table: 'leads', period: 'due', where: { status: ['חדשה', 'לחזור אליה', 'דיברנו, חושבת'] } },
      { label: 'מתעניינות חדשות', table: 'leads', count: { status: 'חדשה' } },
      { label: 'נרשמו ועוד לא שילמו', table: 'signups', where: { status: ['נרשמה, לא שילמה', 'שילמה חלק'] } },
      { label: 'נרשמו החודש', table: 'signups', period: 'month', where: { status: ['נרשמה, לא שילמה', 'שילמה חלק', 'שילמה'] } }
    ],
    focus: { table: 'leads', where: { status: ['חדשה', 'לחזור אליה', 'דיברנו, חושבת'] }, label: 'מחכות שתחזרי אליהן' },
    upcoming: { table: 'leads', field: 'followup', days: 7 }
  },

  automations: [
    { label: 'רשימת "למי לחזור היום" בכל פתיחה, כולל מי שהתאחרה', status: 'פעיל' },
    { label: 'כפתור וואטסאפ עם הודעה מוכנה, שאפשר לשנות לפני שליחה', status: 'פעיל' },
    { label: 'בכל סדנה: כמה נרשמו, כמה מקומות נשארו ומי לא שילמה', status: 'פעיל' },
    { label: 'מתעניינת שעוברת ל"נרשמה" נכנסת לבד לרשימת הנרשמות', status: 'פעיל' },
    { label: 'בכל סדנה: מייל לכל הקבוצה, וכפתור ששולח לכל אחת את הקישור לקבוצת הוואטסאפ', status: 'פעיל' },
    { label: 'ייצוא כל רשימה לאקסל', status: 'פעיל' },
    { label: 'רשימת "למי לחזור היום" גם במייל ב-8:00', status: 'פעיל' },
    { label: 'פניות מהטופס באתר נכנסות לבד למערכת', status: 'בהמשך' }
  ],

  publicForms: [],

  samples: {}
};
