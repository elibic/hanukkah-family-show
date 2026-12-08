// המראה המקולקלת - הפתעות
export interface MirrorSurprise {
  id: string
  text: string
  icon: string
  mode: 'slow' | 'hands' | 'faces' | 'swap' | 'robot' | 'freeze' | 'fast' | 'animal' | 'head' | 'normal'
}
export const mirrorSurprises: MirrorSurprise[] = [
  { id: 'slow', text: 'עכשיו בהילוך איטי!', icon: '🐢', mode: 'slow' },
  { id: 'hands', text: 'עכשיו רק עם הידיים!', icon: '🙌', mode: 'hands' },
  { id: 'faces', text: 'עכשיו עושים פרצופים!', icon: '🤪', mode: 'faces' },
  { id: 'swap', text: 'עכשיו מתחלפים!', icon: '🔄', mode: 'swap' },
  { id: 'robot', text: 'עכשיו כמו רובוט!', icon: '🤖', mode: 'robot' },
  { id: 'freeze', text: 'עכשיו קופאים במקום!', icon: '🧊', mode: 'freeze' },
  { id: 'fast', text: 'עכשיו מהר מהר!', icon: '⚡', mode: 'fast' },
  { id: 'animal', text: 'עכשיו כמו קוף!', icon: '🐒', mode: 'animal' },
  { id: 'head', text: 'עכשיו רק עם הראש!', icon: '🙆', mode: 'head' },
  { id: 'penguin', text: 'עכשיו כמו פינגווין!', icon: '🐧', mode: 'animal' },
  { id: 'tiny', text: 'עכשיו תנועות קטנטנות!', icon: '🐜', mode: 'slow' },
  { id: 'giant', text: 'עכשיו תנועות ענקיות!', icon: '🦒', mode: 'fast' },
]

// דו קרב הצחוקים - הנחיות מיוחדות
export const duelRules = [
  { id: 'faces', text: 'מותר רק לעשות פרצופים', icon: '🤪' },
  { id: 'animals', text: 'מותר רק להשמיע קולות של חיות', icon: '🐮' },
  { id: 'robot', text: 'חייבים לדבר כמו רובוט', icon: '🤖' },
  { id: 'lemon', text: 'חייבים להעמיד פנים שאוכלים לימון', icon: '🍋' },
  { id: 'brows', text: 'מותר רק להזיז את הגבות', icon: '🤨' },
  { id: 'mouse', text: 'מדברים רק בקול של עכבר', icon: '🐭' },
  { id: 'latke', text: 'מותר רק להגיד "לביבה" בכל מיני קולות', icon: '🥔' },
  { id: 'gibberish', text: 'מספרים בדיחה בשפה מומצאת', icon: '🗣️' },
  { id: 'nose', text: 'מותר רק להזיז את האף והשפתיים', icon: '👃' },
  { id: 'free', text: 'בלי חוקים - הכול מותר (בלי לגעת!)', icon: '🎉' },
]

// מה נעלם - חפצים צבעוניים וברורים
export const memoryObjects = [
  ['תפוח', '🍎'], ['בננה', '🍌'], ['אבטיח', '🍉'], ['תות', '🍓'], ['ענבים', '🍇'], ['סופגנייה', '🍩'],
  ['בלון', '🎈'], ['כדור', '⚽'], ['מכונית', '🚗'], ['אוטובוס', '🚌'], ['מטוס', '✈️'], ['כלב', '🐶'],
  ['חתול', '🐱'], ['פיל', '🐘'], ['אריה', '🦁'], ['צפרדע', '🐸'], ['צב', '🐢'], ['פרפר', '🦋'],
  ['פרח', '🌸'], ['שמש', '☀️'], ['ירח', '🌙'], ['כוכב', '⭐'], ['מתנה', '🎁'], ['מפתח', '🔑'],
  ['שעון', '⏰'], ['גיטרה', '🎸'], ['תוף', '🥁'], ['דובי', '🧸'], ['חנוכייה', '🕎'], ['גלידה', '🍦'],
  ['עוגה', '🎂'], ['פיצה', '🍕'], ['כתר', '👑'], ['טיל', '🚀'], ['קשת', '🌈'], ['פינגווין', '🐧'],
  ['ברווז', '🦆'], ['דג', '🐟'], ['עוגייה', '🍪'], ['תירס', '🌽'], ['כובע', '🎩'], ['רכבת', '🚂'],
].map(([name, icon]) => ({ id: name, name, icon }))
