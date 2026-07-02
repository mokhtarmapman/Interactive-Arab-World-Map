/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ArabCountry {
  id: string; // ISO 3-letter code (e.g., "EGY")
  nameAr: string; // Arabic name
  nameEn: string; // English name
  capitalAr: string; // Arabic capital
  capitalEn: string; // English capital
  flag: string; // Flag emoji
  factAr: string; // Arabic educational fact
  regionAr: string; // Arabic region category
  lat: number; // Approximate latitude for geographic fallback/reference
  lng: number; // Approximate longitude for geographic fallback/reference
}

export type GameMode = 'explore' | 'identify_country' | 'guess_capital' | 'who_am_i';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameState {
  mode: GameMode;
  difficulty: Difficulty;
  score: number;
  totalQuestions: number;
  currentQuestionIndex: number;
  streak: number;
  highestStreak: number;
  completedIds: string[];
  currentCountryId: string | null;
  wrongAttempts: string[];
  isAnswered: boolean;
  gameHistory: {
    countryId: string;
    correct: boolean;
    attempts: number;
  }[];
}

export const ARAB_COUNTRIES: ArabCountry[] = [
  {
    id: 'EGY',
    nameAr: 'مصر',
    nameEn: 'Egypt',
    capitalAr: 'القاهرة',
    capitalEn: 'Cairo',
    flag: '🇪🇬',
    factAr: 'موطن الأهرامات ونهر النيل، أحد أطول أنهار العالم، وتتمتع بتاريخ يمتد لآلاف السنين وتعد قلب العالم العربي النابض.',
    regionAr: 'شمال أفريقيا',
    lat: 26.8206,
    lng: 30.8025,
  },
  {
    id: 'SAU',
    nameAr: 'المملكة العربية السعودية',
    nameEn: 'Saudi Arabia',
    capitalAr: 'الرياض',
    capitalEn: 'Riyadh',
    flag: '🇸🇦',
    factAr: 'مهبط الوحي وتضم الحرمين الشريفين، وتعتبر أكبر دولة في شبه الجزيرة العربية وتجمع بين الحداثة والتراث التاريخي العريق.',
    regionAr: 'شبه الجزيرة العربية والخليج',
    lat: 23.8859,
    lng: 45.0792,
  },
  {
    id: 'DZA',
    nameAr: 'الجزائر',
    nameEn: 'Algeria',
    capitalAr: 'الجزائر',
    capitalEn: 'Algiers',
    flag: '🇩🇿',
    factAr: 'أكبر دولة في أفريقيا والوطن العربي من حيث المساحة، وتعرف ببلد المليون ونصف المليون شهيد وتتميز بتنوع طبيعتها الخلابة.',
    regionAr: 'شمال أفريقيا',
    lat: 28.0339,
    lng: 1.6596,
  },
  {
    id: 'SDN',
    nameAr: 'السودان',
    nameEn: 'Sudan',
    capitalAr: 'الخرطوم',
    capitalEn: 'Khartoum',
    flag: '🇸🇩',
    factAr: 'يجري فيها النيل الأزرق والنيل الأبيض ليلتقيا في الخرطوم، وتضم أهرامات البجراوية الأثرية وتشتهر بأراضيها الزراعية الخصبة وثقافتها المتنوعة.',
    regionAr: 'شمال أفريقيا',
    lat: 12.8628,
    lng: 30.2176,
  },
  {
    id: 'IRQ',
    nameAr: 'العراق',
    nameEn: 'Iraq',
    capitalAr: 'بغداد',
    capitalEn: 'Baghdad',
    flag: '🇮🇶',
    factAr: 'أرض الرافدين (دجلة والفرات)، مهد الحضارات السومرية والبابلية والآشورية القديمة، ومنارة العلم والأدب عبر العصور.',
    regionAr: 'الشام والعراق',
    lat: 33.2232,
    lng: 43.6793,
  },
  {
    id: 'MAR',
    nameAr: 'المغرب',
    nameEn: 'Morocco',
    capitalAr: 'الرباط',
    capitalEn: 'Rabat',
    flag: '🇲🇦',
    factAr: 'مملكة عريقة تضم أقدم جامعة مستمرة في العالم (جامعة القرويين بفاس) وتتميز بفنها المعماري الساحر وجبال الأطلس الشامخة.',
    regionAr: 'شمال أفريقيا',
    lat: 31.7917,
    lng: -7.0926,
  },
  {
    id: 'YEM',
    nameAr: 'اليمن',
    nameEn: 'Yemen',
    capitalAr: 'صنعاء',
    capitalEn: 'Sanaa',
    flag: '🇾🇪',
    factAr: 'موطن حضارة سبأ وحمير، وتشتهر بمدينة صنعاء القديمة ذات العمارة الطينية الفريدة وميناء عدن التاريخي وأشجار اللبان النادرة.',
    regionAr: 'شبه الجزيرة العربية والخليج',
    lat: 15.5527,
    lng: 48.5164,
  },
  {
    id: 'SYR',
    nameAr: 'سوريا',
    nameEn: 'Syria',
    capitalAr: 'دمشق',
    capitalEn: 'Damascus',
    flag: '🇸🇾',
    factAr: 'تضم دمشق الأثرية، أقدم عاصمة مأهولة في التاريخ بدون انقطاع، وهي مهد الكتابة الأبجدية الأولى (أوغاريت) وحضارات عريقة.',
    regionAr: 'الشام والعراق',
    lat: 34.8021,
    lng: 38.9968,
  },
  {
    id: 'TUN',
    nameAr: 'تونس',
    nameEn: 'Tunisia',
    capitalAr: 'تونس',
    capitalEn: 'Tunis',
    flag: '🇹🇳',
    factAr: 'أرض قرطاج ومنافسة روما القديمة، وتضم جامع الزيتونة الأثري والمسرح الروماني الكبير في الجم وتتميز بشواطئها الجميلة وثقافتها الخضراء.',
    regionAr: 'شمال أفريقيا',
    lat: 33.8869,
    lng: 9.5375,
  },
  {
    id: 'SOM',
    nameAr: 'الصومال',
    nameEn: 'Somalia',
    capitalAr: 'مقديشو',
    capitalEn: 'Mogadishu',
    flag: '🇸🇴',
    factAr: 'تقع في القرن الأفريقي وتمتلك أطول ساحل في قارة أفريقيا، وتلقب ببلد الشعراء لعراقة ثقافتها الشفوية والشعرية وإرثها البحري.',
    regionAr: 'شرق أفريقيا',
    lat: 5.1521,
    lng: 46.1996,
  },
  {
    id: 'JOR',
    nameAr: 'الأردن',
    nameEn: 'Jordan',
    capitalAr: 'عمان',
    capitalEn: 'Amman',
    flag: '🇯🇴',
    factAr: 'تضم مدينة البتراء الوردية المنحوتة في الصخر، وهي إحدى عجائب الدنيا السبع، بالإضافة إلى البحر الميت الذي يعد أخفض نقطة على اليابسة.',
    regionAr: 'الشام والعراق',
    lat: 30.5852,
    lng: 36.2384,
  },
  {
    id: 'ARE',
    nameAr: 'الإمارات العربية المتحدة',
    nameEn: 'الإمارات',
    capitalAr: 'أبوظبي',
    capitalEn: 'Abu Dhabi',
    flag: '🇦🇪',
    factAr: 'اتحاد يضم سبع إمارات متحدة، وتشتهر بنهضتها العمرانية والتكنولوجية السريعة وبها برج خليفة، أطول ناطحة سحاب في العالم.',
    regionAr: 'شبه الجزيرة العربية والخليج',
    lat: 23.4241,
    lng: 53.8478,
  },
  {
    id: 'LBY',
    nameAr: 'ليبيا',
    nameEn: 'Libya',
    capitalAr: 'طرابلس',
    capitalEn: 'Tripoli',
    flag: '🇱🇾',
    factAr: 'تتميز بساحل طويل غني بالآثار الإغريقية والرومانية كمدينة لبدة الكبرى، وتضم واحات صحراوية ساحرة وثروات طبيعية هائلة.',
    regionAr: 'شمال أفريقيا',
    lat: 26.3351,
    lng: 17.2283,
  },
  {
    id: 'PSE',
    nameAr: 'فلسطين',
    nameEn: 'Palestine',
    capitalAr: 'القدس',
    capitalEn: 'Jerusalem',
    flag: '🇵🇸',
    factAr: 'أرض الرسالات السماوية والأنبياء وتاريخ عريق يمتد لآلاف السنين، تضم مدينة القدس الشريف بمسجدها الأقصى وقبة الصخرة وكنيسة القيامة والمهد.',
    regionAr: 'الشام والعراق',
    lat: 31.9522,
    lng: 35.2332,
  },
  {
    id: 'LBN',
    nameAr: 'لبنان',
    nameEn: 'Lebanon',
    capitalAr: 'بيروت',
    capitalEn: 'Beirut',
    flag: '🇱🇧',
    factAr: 'موطن الفينيقيين صناع السفن ومخترعي الأبجدية، وتشتهر بغابات الأرز الشامخة وجبالها المكسوة بالثلوج المطلة على ساحل المتوسط الجميل.',
    regionAr: 'الشام والعراق',
    lat: 33.8547,
    lng: 35.8623,
  },
  {
    id: 'OMN',
    nameAr: 'سلطنة عمان',
    nameEn: 'Oman',
    capitalAr: 'مسقط',
    capitalEn: 'Muscat',
    flag: '🇴🇲',
    factAr: 'تتميز بتاريخ بحري وإمبراطوري قديم، وقلاع وحصون أثرية شامخة، وتعتبر نموذجاً للسلام والجمال الطبيعي الهادئ وسياحة الوديان الخضراء.',
    regionAr: 'شبه الجزيرة العربية والخليج',
    lat: 21.5126,
    lng: 55.9233,
  },
  {
    id: 'KWT',
    nameAr: 'الكويت',
    nameEn: 'Kuwait',
    capitalAr: 'الكويت',
    capitalEn: 'Kuwait City',
    flag: '🇰🇼',
    factAr: 'تتميز بأبراجها المعمارية الشهيرة وخليجها البحري النابض، وتعتبر رائدة في الحركة الثقافية والأدبية والعمل الإنساني في منطقة الخليج العربي.',
    regionAr: 'شبه الجزيرة العربية والخليج',
    lat: 29.3117,
    lng: 47.4818,
  },
  {
    id: 'MRT',
    nameAr: 'موريتانيا',
    nameEn: 'Mauritania',
    capitalAr: 'نواكشوط',
    capitalEn: 'Nouakchott',
    flag: '🇲🇷',
    factAr: 'بلاد المليون شاعر، تربط بين شمال أفريقيا وغربها، وتشتهر بمدينة شنقيط التاريخية ومكتباتها الصحراوية التي تحفظ مخطوطات نادرة من قرون مضت.',
    regionAr: 'شمال أفريقيا',
    lat: 21.0079,
    lng: -10.9408,
  },
  {
    id: 'QAT',
    nameAr: 'قطر',
    nameEn: 'Qatar',
    capitalAr: 'الدوحة',
    capitalEn: 'Doha',
    flag: '🇶🇦',
    factAr: 'شبه جزيرة تحتضن متاحف عالمية وتتميز بنهضة تعليمية وحضارية سريعة، واستضافت أول بطولة كأس عالم لكرة القدم تاريخياً في الشرق الأوسط عام 2022.',
    regionAr: 'شبه الجزيرة العربية والخليج',
    lat: 25.3548,
    lng: 51.1839,
  },
  {
    id: 'BHR',
    nameAr: 'البحرين',
    nameEn: 'Bahrain',
    capitalAr: 'المنامة',
    capitalEn: 'Manama',
    flag: '🇧🇭',
    factAr: 'مملكة أرخبيلية (مجموعة جزر) عرفت تاريخياً بحضارة دلمون العريقة ومهنة الغوص وصيد اللؤلؤ الطبيعي الذي اشتهرت به عالمياً.',
    regionAr: 'شبه الجزيرة العربية والخليج',
    lat: 25.9304,
    lng: 50.6377,
  },
  {
    id: 'DJI',
    nameAr: 'جيبوتي',
    nameEn: 'Djibouti',
    capitalAr: 'جيبوتي',
    capitalEn: 'Djibouti City',
    flag: '🇩🇯',
    factAr: 'تقع على مضيق باب المندب الاستراتيجي، وتضم بحيرة عسل التي تعد أكثر البحيرات ملوحة وثاني أخفض نقطة على كوكب الأرض.',
    regionAr: 'شرق أفريقيا',
    lat: 11.8251,
    lng: 42.5903,
  },
  {
    id: 'COM',
    nameAr: 'جزر القمر',
    nameEn: 'Comoros',
    capitalAr: 'موروني',
    capitalEn: 'Moroni',
    flag: '🇰🇲',
    factAr: 'دولة جزرية ساحرة تقع في المحيط الهندي وتلقب بجزر العطور بسبب وفرة زراعة زهور اليلانغ يلانغ والتوابل والنباتات العطرية.',
    regionAr: 'شرق أفريقيا',
    lat: -11.8750,
    lng: 43.8722,
  },
];
