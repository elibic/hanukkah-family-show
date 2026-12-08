// מכונת השטויות - פעולות (גלגל 2) וסגנונות (גלגל 3)
export interface Action {
  id: string
  text: string // infinitive phrase: "לטגן לביבות"
  icon: string
  tags?: string[]
}
export interface Style {
  id: string
  m: string
  f: string
  icon: string
  avoid?: string[] // action tags this style does not combine with
  menOnly?: boolean // e.g. singing: kept for men only (kol isha)
}

export const actions: Action[] = [
  { id: 'latkes', text: 'לטגן לביבות', icon: '🥔', tags: ['cook'] },
  { id: 'spaghetti', text: 'לאכול ספגטי', icon: '🍝', tags: ['eat'] },
  { id: 'laundry', text: 'לתלות כביסה', icon: '👕' },
  { id: 'glasses', text: 'לחפש משקפיים', icon: '👓', tags: ['search'] },
  { id: 'diaper', text: 'להחליף חיתול', icon: '🧷', tags: ['baby'] },
  { id: 'bus', text: 'לנסוע באוטובוס', icon: '🚌', tags: ['sit'] },
  { id: 'umbrella', text: 'לפתוח מטרייה', icon: '☂️' },
  { id: 'coffee', text: 'להכין קפה', icon: '☕', tags: ['cook'] },
  { id: 'mosquito', text: 'להבריח יתוש', icon: '🦟' },
  { id: 'wakeup', text: 'לקום בבוקר', icon: '⏰', tags: ['sleep'] },
  { id: 'sleep', text: 'לנסות להירדם', icon: '😴', tags: ['sleep'] },
  { id: 'groceries', text: 'לסחוב שקיות קניות', icon: '🛍️', tags: ['heavy'] },
  { id: 'sour', text: 'לאכול משהו חמוץ', icon: '🍋', tags: ['eat'] },
  { id: 'balloon', text: 'לנפח בלון', icon: '🎈' },
  { id: 'omelet', text: 'להכין חביתה', icon: '🍳', tags: ['cook'] },
  { id: 'supermarket', text: 'לעשות קניות בסופר', icon: '🛒' },
  { id: 'rockbaby', text: 'להרדים תינוק', icon: '👶', tags: ['baby'] },
  { id: 'keys', text: 'לחפש את המפתחות', icon: '🔑', tags: ['search'] },
  { id: 'donut', text: 'לאכול סופגנייה', icon: '🍩', tags: ['eat'] },
  { id: 'phone', text: 'לדבר בטלפון', icon: '📞', tags: ['talk'] },
  { id: 'teeth', text: 'לצחצח שיניים', icon: '🦷' },
  { id: 'candles', text: 'להדליק נרות חנוכה', icon: '🕎' },
  { id: 'dreidel', text: 'לסובב סביבון', icon: '🌀' },
  { id: 'dishes', text: 'לשטוף כלים', icon: '🍽️' },
  { id: 'shoes', text: 'לנעול נעליים', icon: '👟' },
  { id: 'dough', text: 'ללוש בצק לסופגניות', icon: '🍩', tags: ['cook'] },
  { id: 'mop', text: 'לשטוף את הרצפה', icon: '🧽' },
  { id: 'icecream', text: 'לאכול גלידה שנמסה', icon: '🍦', tags: ['eat'] },
  { id: 'parking', text: 'לחפש חנייה', icon: '🅿️', tags: ['drive', 'search'] },
  { id: 'drive', text: 'לנהוג במכונית', icon: '🚗', tags: ['drive', 'sit'] },
  { id: 'photo', text: 'לצלם תמונה משפחתית', icon: '📷' },
  { id: 'soup', text: 'לאכול מרק חם', icon: '🍲', tags: ['eat'] },
  { id: 'sweep', text: 'לטאטא את הבית', icon: '🧹' },
  { id: 'fold', text: 'לקפל כביסה', icon: '🧺' },
  { id: 'exercise', text: 'להתעמל בבוקר', icon: '🏋️' },
  { id: 'soccer', text: 'לשחק כדורגל', icon: '⚽' },
  { id: 'cat', text: 'לרדוף אחרי חתול', icon: '🐈' },
  { id: 'plants', text: 'להשקות עציצים', icon: '🌻' },
  { id: 'doctor', text: 'לחכות בתור לרופא', icon: '🩺', tags: ['sit'] },
  { id: 'jar', text: 'לפתוח צנצנת מלפפונים', icon: '🥒' },
  { id: 'salad', text: 'להכין סלט', icon: '🥗', tags: ['cook'] },
  { id: 'guitar', text: 'לנגן בגיטרה', icon: '🎸' },
  { id: 'wedding', text: 'להתלבש לחתונה', icon: '🤵' },
  { id: 'blocks', text: 'לבנות מגדל קוביות', icon: '🧱' },
  { id: 'newspaper', text: 'לקרוא עיתון', icon: '📰', tags: ['sit'] },
  { id: 'ducks', text: 'להאכיל ברווזים', icon: '🦆' },
  { id: 'sock', text: 'לחפש גרב שנעלמה', icon: '🧦', tags: ['search'] },
  { id: 'windows', text: 'לנקות חלונות', icon: '🪣' },
  { id: 'hammer', text: 'לתקוע מסמר בקיר', icon: '🔨' },
  { id: 'gift', text: 'לפתוח מתנה של חנוכה', icon: '🎁' },
  { id: 'deals', text: 'לחפש מבצעים בסופר', icon: '🏷️', tags: ['search'] },
  { id: 'airport', text: 'לעבור בדיקה בשדה התעופה', icon: '🛄' },
  { id: 'suitcase', text: 'לסגור מזוודה מפוצצת', icon: '🧳', tags: ['heavy'] },
  { id: 'goat', text: 'לחלוב עז', icon: '🐐' },
  { id: 'sheep', text: 'לרעות כבשים', icon: '🐑' },
  { id: 'paint', text: 'לצבוע קיר', icon: '🖌️' },
  { id: 'drill', text: 'לקדוח חור בקיר', icon: '🪛' },
]

export const styles: Style[] = [
  { id: 'penguin', m: 'כמו פינגווין', f: 'כמו פינגווינית', icon: '🐧' },
  { id: 'monkey', m: 'כמו קוף', f: 'כמו קופה', icon: '🐒' },
  { id: 'slowmo', m: 'בהילוך איטי', f: 'בהילוך איטי', icon: '🐢' },
  { id: 'robot', m: 'כמו רובוט', f: 'כמו רובוטית', icon: '🤖' },
  { id: 'brokenrobot', m: 'כמו רובוט מקולקל', f: 'כמו רובוטית מקולקלת', icon: '🔧' },
  { id: 'baby', m: 'כמו תינוק', f: 'כמו תינוקת', icon: '🍼', avoid: ['baby'] },
  { id: 'hotfloor', m: 'כאילו הרצפה רותחת', f: 'כאילו הרצפה רותחת', icon: '🔥', avoid: ['sit', 'sleep'] },
  { id: 'sticky', m: 'כאילו הכול דביק', f: 'כאילו הכול דביק', icon: '🍯' },
  { id: 'wind', m: 'כאילו יש רוח חזקה', f: 'כאילו יש רוח חזקה', icon: '🌪️' },
  { id: 'moon', m: 'כאילו הוא על הירח', f: 'כאילו היא על הירח', icon: '🌙' },
  { id: 'quiet', m: 'כאילו הוא מנסה לא להעיר תינוק', f: 'כאילו היא מנסה לא להעיר תינוק', icon: '🤫', avoid: ['baby', 'sleep'] },
  { id: 'hurry', m: 'כאילו הוא ממש ממהר', f: 'כאילו היא ממש ממהרת', icon: '⏱️' },
  { id: 'rubber', m: 'כאילו הוא עשוי מגומי', f: 'כאילו היא עשויה מגומי', icon: '🤸' },
  { id: 'detective', m: 'כאילו הוא בלש', f: 'כאילו היא בלשית', icon: '🕵️' },
  { id: 'royal', m: 'כאילו הוא מלך', f: 'כאילו היא מלכה', icon: '👑' },
  { id: 'underwater', m: 'כאילו הוא מתחת למים', f: 'כאילו היא מתחת למים', icon: '🐠' },
  { id: 'space', m: 'כאילו הוא אסטרונאוט בחלל', f: 'כאילו היא אסטרונאוטית בחלל', icon: '🚀' },
  { id: 'opera', m: 'כמו זמר אופרה', f: 'כמו זמר אופרה', icon: '🎤', menOnly: true },
  { id: 'hero', m: 'כמו מכבי גיבור', f: 'כמו יהודית הגיבורה', icon: '🛡️' },
  { id: 'dino', m: 'כמו דינוזאור', f: 'כמו דינוזאורית', icon: '🦖' },
  { id: 'cat', m: 'כמו חתול', f: 'כמו חתולה', icon: '🐱' },
  { id: 'tired', m: 'כאילו הוא הכי עייף בעולם', f: 'כאילו היא הכי עייפה בעולם', icon: '🥱', avoid: ['sleep'] },
  { id: 'old', m: 'כאילו הוא בן 100', f: 'כאילו היא בת 100', icon: '🧓' },
  { id: 'scared', m: 'כאילו הוא נבהל מכל רעש', f: 'כאילו היא נבהלת מכל רעש', icon: '😱' },
  { id: 'butterfly', m: 'כמו פרפר', f: 'כמו פרפרית', icon: '🦋' },
  { id: 'police', m: 'כמו שוטר תנועה', f: 'כמו שוטרת תנועה', icon: '👮' },
  { id: 'coaster', m: 'כאילו הוא ברכבת הרים', f: 'כאילו היא ברכבת הרים', icon: '🎢' },
  { id: 'olympic', m: 'כמו ספורטאי באולימפיאדה', f: 'כמו ספורטאית באולימפיאדה', icon: '🏅' },
  { id: 'heavy', m: 'כאילו הכול כבד מאוד מאוד', f: 'כאילו הכול כבד מאוד מאוד', icon: '🏋️', avoid: ['heavy'] },
  { id: 'duck', m: 'כמו ברווז', f: 'כמו ברווזה', icon: '🦆' },
  { id: 'cold', m: 'כאילו הוא קופא מקור', f: 'כאילו היא קופאת מקור', icon: '🥶' },
  { id: 'chef', m: 'כמו שף במסעדה יוקרתית', f: 'כמו שפית במסעדה יוקרתית', icon: '👨‍🍳', avoid: ['cook'] },
  { id: 'elephant', m: 'כמו פיל', f: 'כמו פילה', icon: '🐘' },
  { id: 'russian', m: 'כאילו הוא מדבר רק ברוסית', f: 'כאילו היא מדברת רק ברוסית', icon: '🪆' },
  { id: 'farmer', m: 'כמו חוואי אמיתי', f: 'כמו חוואית אמיתית', icon: '🤠' },
  { id: 'excited', m: 'כאילו הוא הכי שמח בעולם', f: 'כאילו היא הכי שמחה בעולם', icon: '🤩' },
]

export const compatible = (a: Action, s: Style) => !(s.avoid ?? []).some((t) => (a.tags ?? []).includes(t))
