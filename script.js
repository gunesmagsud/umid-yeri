const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

let currentLang = "az";
let currentTheme = "light";
let activeFilter = "all";
let amount = 25;
let inlineAmount = 25;
let modalMode = "donate"; // "donate" | "friend" | "child"
let activeChildProductId = null;
let selectedFriendRole = "mentor";
let activeArticleId = null;

// Karusel vəziyyəti
let currentSlide = 0;
const totalSlides = $$("#carouselTrack .carousel-slide").length;
let carouselTimer = null;

// Axtarış vəziyyəti
let lastSearchQuery = "";
let lastSearchMatches = [];
let lastSearchIndex = -1;

// Scroll-spy müvəqqəti kilidi (menyudan klikləyərkən hamar keçid zamanı aktiv sinfin sıçramaması üçün)
let scrollSpyLockedUntil = 0;

// Dil dəyişəndə dinamik status mesajlarını yenidən tərcümə etmək üçün son mesaj açarları
const statusState = {
    form: null,
    donate: null,
    inlineDonate: null,
    order: null,
    search: null
};

// Mağaza məhsulları məlumat bazası
const PRODUCTS = {
    "painting-spring": {
        price: 45,
        az: { name: "“Bahar ümidi” — kətan rəsm əsəri", child: "Aylin (10 yaş)" },
        en: { name: "“Spring Hope” — Canvas Painting", child: "Aylin (age 10)" }
    },
    "craft-teddy": {
        price: 28,
        az: { name: "Əl işi toxunma ayı oyuncağı", child: "Nərgiz (12 yaş)" },
        en: { name: "Handmade Knitted Teddy Bear", child: "Nargiz (age 12)" }
    },
    "craft-mug": {
        price: 24,
        az: { name: "Əl işi keramika fincan", child: "Murad (13 yaş)" },
        en: { name: "Handmade Ceramic Mug", child: "Murad (age 13)" }
    },
    "souvenir-cards": {
        price: 15,
        az: { name: "Əl işi açıqca dəsti (5 ədəd)", child: "Leyla və qrupu (9 yaş)" },
        en: { name: "Handmade Greeting Card Set (5 pcs)", child: "Leyla & group (age 9)" }
    },
    "souvenir-house": {
        price: 32,
        az: { name: "Rənglənmiş taxta ev suveniri", child: "Emil (14 yaş)" },
        en: { name: "Painted Wooden House Souvenir", child: "Emil (age 14)" }
    },
    "craft-bracelet": {
        price: 18,
        az: { name: "Əl işi muncuq qolbaq", child: "Fidan (11 yaş)" },
        en: { name: "Handmade Beaded Bracelet", child: "Fidan (age 11)" }
    }
};

// Səbət: { productId: quantity }
const cart = new Map();

// Şəkillər üçün ehtiyat SVG illüstrasiyaları (xarici/lokal şəkil yüklənmədikdə avtomatik əvəzləyir)
function buildFallbackSvg(kind) {
    const map = {
        shelter: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 360 240'><rect width='360' height='240' fill='%23fbf4f1'/><polygon points='180,44 90,112 270,112' fill='%23b95f70'/><rect x='110' y='112' width='140' height='94' rx='8' fill='%23fffaf6' stroke='%23e4c4c1' stroke-width='4'/><path d='M180 176 C158 159 151 140 165 132 C173 128 180 136 180 136 C180 136 187 128 195 132 C209 140 202 159 180 176 Z' fill='%23b95f70'/></svg>",
        care: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 360 240'><rect width='360' height='240' fill='%23fff8f4'/><circle cx='180' cy='120' r='58' fill='%23f7e3e6'/><path d='M180 148 C154 128 145 106 162 96 C172 90 180 100 180 100 C180 100 188 90 198 96 C215 106 206 128 180 148 Z' fill='%23b95f70'/></svg>",
        education: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 360 240'><rect width='360' height='240' fill='%23fbf4f1'/><rect x='78' y='62' width='204' height='122' rx='10' fill='%23fff' stroke='%23e2c7c3' stroke-width='4'/><line x1='180' y1='64' x2='180' y2='182' stroke='%23e2c7c3' stroke-width='3'/><circle cx='128' cy='112' r='16' fill='%23e5b65d'/><rect x='204' y='96' width='52' height='10' rx='5' fill='%23ce7d89'/><rect x='204' y='118' width='42' height='10' rx='5' fill='%23e7b2a9'/></svg>",
        painting: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 360 240'><rect width='360' height='240' fill='%23fff6f2'/><circle cx='278' cy='64' r='28' fill='%23f5d07a'/><path d='M0 175 Q90 120 190 165 T360 145 L360 240 L0 240 Z' fill='%23e8b8bf'/><path d='M0 195 Q120 155 240 190 T360 175 L360 240 L0 240 Z' fill='%23b95f70' opacity='0.85'/><rect x='24' y='20' width='312' height='200' rx='10' fill='none' stroke='%23e7d1cd' stroke-width='4'/></svg>",
        teddy: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 360 240'><rect width='360' height='240' fill='%23fbf4f1'/><circle cx='140' cy='76' r='22' fill='%23d89aa2'/><circle cx='220' cy='76' r='22' fill='%23d89aa2'/><circle cx='180' cy='106' r='44' fill='%23e8b8bf'/><ellipse cx='180' cy='175' rx='48' ry='44' fill='%23e8b8bf'/><circle cx='164' cy='98' r='5' fill='%2344353a'/><circle cx='196' cy='98' r='5' fill='%2344353a'/><ellipse cx='180' cy='116' rx='16' ry='12' fill='%23fffaf6'/><circle cx='180' cy='112' r='5' fill='%23b95f70'/></svg>",
        mug: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 360 240'><rect width='360' height='240' fill='%23fff8f4'/><rect x='115' y='78' width='115' height='118' rx='22' fill='%23f5e0e1' stroke='%23b95f70' stroke-width='4'/><path d='M230 100 C264 100 264 162 230 162' fill='none' stroke='%23b95f70' stroke-width='8' stroke-linecap='round'/><path d='M172 152 C152 136 146 116 160 108 C168 104 172 112 172 112 C172 112 176 104 184 108 C198 116 192 136 172 152 Z' fill='%23b95f70'/></svg>",
        bracelet: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 360 240'><rect width='360' height='240' fill='%23fbf4f1'/><circle cx='180' cy='120' r='58' fill='none' stroke='%23e4c4c1' stroke-width='4'/><circle cx='180' cy='62' r='11' fill='%23b95f70'/><circle cx='221' cy='79' r='11' fill='%23e5b65d'/><circle cx='238' cy='120' r='11' fill='%23ce7d89'/><circle cx='221' cy='161' r='11' fill='%23849e70'/><circle cx='180' cy='178' r='11' fill='%23b95f70'/><circle cx='139' cy='161' r='11' fill='%23e5b65d'/><circle cx='122' cy='120' r='11' fill='%23ce7d89'/><circle cx='139' cy='79' r='11' fill='%23849e70'/></svg>",
        default: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 360 240'><rect width='360' height='240' fill='%23fbf4f1'/><circle cx='180' cy='120' r='48' fill='%23f5e0e1'/><path d='M180 144 C156 125 148 104 164 95 C173 90 180 99 180 99 C180 99 187 90 196 95 C212 104 204 125 180 144 Z' fill='%23b95f70'/></svg>"
    };
    return "data:image/svg+xml;utf8," + (map[kind] || map.default);
}

$$("img").forEach((img) => {
    img.addEventListener("error", () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = "1";
        img.src = buildFallbackSvg(img.dataset.fallbackKind || "default");
    });
});

// Fəaliyyət istiqamətləri, Rubrikalar və Xəbər / Media oxu materialları
const ARTICLES = {
    "fealiyyet-siginacaq": {
        az: {
            eyebrow: "FƏALİYYƏTİMİZ • SIĞINACAQ VƏ QULLUQ",
            title: "Təhlükəsiz sığınacaq və 24/7 qayğı",
            meta: "Bakı, Xəzər rayonu, Binə qəsəbəsi • 53 yerlik bina",
            paragraphs: [
                "1997-ci ildən fəaliyyət göstərən “Ümid Yeri” Uşaq Sığınacağı valideyn himayəsindən məhrum olan, zorakılığa və ya çətin həyat şəraitinə məruz qalan 18 yaşınadək uşaqlara müvəqqəti və uzunmüddətli sığınacaq təqdim edir.",
                "2019-cu ilin iyun ayında Heydər Əliyev Fondunun dəstəyi ilə istifadəyə verilmiş 53 yerlik ikimərtəbəli binamızda rahat yataqxanalar, yeməkxana, istirahət zonaları və fasiləsiz pedaqoji-tərbiyəvi nəzarət təmin olunub."
            ],
            quote: "“Hər bir uşaq küçələrin soyuğundan deyil, isti bir ocağın güvənindən güc almalıdır.”"
        },
        en: {
            eyebrow: "OUR WORK • SHELTER & CARE",
            title: "Safe shelter and 24/7 residential care",
            meta: "Bina settlement, Khazar district, Baku • 53-bed facility",
            paragraphs: [
                "Operating since 1997, the “Ümid Yeri” Children's Shelter provides temporary and long-term housing for children under 18 deprived of parental care or facing hardship and neglect.",
                "In our modern 53-bed two-story facility rebuilt in 2019 with the support of the Heydar Aliyev Foundation, residents benefit from comfortable dormitories, nutritious daily meals, and round-the-clock care."
            ],
            quote: "“Every child deserves the warmth and security of a caring home.”"
        }
    },
    "fealiyyet-reabilitasiya": {
        az: {
            eyebrow: "FƏALİYYƏTİMİZ • REABİLİTASİYA",
            title: "Psixoloji, tibbi və hüquqi reabilitasiya",
            meta: "Fərdi müdafiə və bərpa proqramı",
            paragraphs: [
                "Sığınacağa qəbul edilən hər bir uşaq üçün fərdi qiymətləndirmə aparılır. Peşəkar psixoloqlarımız travma sonrası stressi aradan qaldırmaq üçün fərdi və qrup terapiyaları keçirlər.",
                "Eyni zamanda uşaqların tibbi müayinələri, müalicəsi və şəxsiyyət sənədlərinin bərpası üzrə hüquqi yardım prosesi tam şəkildə mərkəzimiz tərəfindən aparılır."
            ],
            quote: "“Sağlam bədən, sakit qəlb və qorunan hüquqlar — uşağın yeni başlanğıcıdır.”"
        },
        en: {
            eyebrow: "OUR WORK • REHABILITATION",
            title: "Psychological, medical and legal rehabilitation",
            meta: "Individual protection & recovery plan",
            paragraphs: [
                "Every child admitted to the shelter receives an individualized care plan. Our psychologists conduct individual and group therapy sessions to help heal emotional trauma.",
                "Our team also coordinates medical check-ups, treatments, and legal support to restore birth certificates, IDs, and guardianship rights."
            ],
            quote: "“A healthy body, calm heart, and protected rights form the basis of a new beginning.”"
        }
    },
    "fealiyyet-tehsil": {
        az: {
            eyebrow: "FƏALİYYƏTİMİZ • TƏHSİL VƏ İNTEQRASİYA",
            title: "Təhsilə cəlbetmə və informatika hazırlığı",
            meta: "Sinif otaqları və informatika kabineti",
            paragraphs: [
                "Məktəbəqədər və məktəb yaşlı uşaqların təhsildən kənarda qalmaması üçün mərkəzimizdə xüsusi sinif otaqları və müasir informatika kabineti fəaliyyət göstərir.",
                "Müəllimlərimiz və könüllü mentorlarımız uşaqlara gündəlik dərslərdə dəstək olur, xarici dillər və kompüter savadlılığı öyrədir, cəmiyyətə tam inteqrasiyasına şərait yaradırlar."
            ],
            quote: "“Təhsil hər uşağın müstəqil və ləyaqətli gələcəyinin ən etibarlı açarıdır.”"
        },
        en: {
            eyebrow: "OUR WORK • EDUCATION & INCLUSION",
            title: "Schooling support and digital literacy",
            meta: "Classrooms & computer lab",
            paragraphs: [
                "To make sure no child falls behind in school, our shelter is equipped with dedicated study classrooms and a modern computer lab.",
                "Teachers and volunteer mentors guide daily homework, catch-up lessons, language skills, and digital literacy for smooth social reintegration."
            ],
            quote: "“Education is the most reliable key to a child's independent future.”"
        }
    },
    "fealiyyet-yaradiciliq": {
        az: {
            eyebrow: "FƏALİYYƏTİMİZ • YARADICILIQ VƏ İDMAN",
            title: "Xalçaçılıq, rəssamlıq və gimnastika bölmələri",
            meta: "Sənətkarlıq emalatxanaları və idman məşğələləri",
            paragraphs: [
                "Uşaqların asudə vaxtını səmərəli və yaradıcı keçirməsi üçün sığınacağımızda xalçaçılıq, rəssamlıq və əl işləri üzrə xüsusi emalatxanalar yaradılıb.",
                "Bundan əlavə, uşaqlarımız idman və gimnastika bölmələrində müntəzəm məşq edərək həm fiziki sağlamlıqlarını gücləndirir, həm də yarış və sərgilərdə uğurla çıxış edirlər."
            ],
            quote: "“Öz əlləri ilə yaratdıqları hər əsər uşaqlara öz gücünə inam qazandırır.”"
        },
        en: {
            eyebrow: "OUR WORK • CRAFTS & SPORTS",
            title: "Carpet weaving, art studios and gymnastics",
            meta: "Artisan workshops & sports clubs",
            paragraphs: [
                "To make free time meaningful and inspiring, our center runs specialized workshops for carpet weaving, painting, and handmade crafts.",
                "Residents also take part in regular gymnastics and sports training, building physical strength, teamwork, and pride at exhibitions."
            ],
            quote: "“Every creation made with their own hands builds lasting self-confidence.”"
        }
    },
    "ana-sozu": {
        az: {
            eyebrow: "SƏRBƏST RUBRİKA • ANA SÖZÜ",
            title: "Ana sözü: Hər uşaq isti bir ocağa layiqdir",
            meta: "Nigar Mənsimli • Sığınacağın təsisçisi və rəhbəri",
            paragraphs: [
                "1997-ci ildən bu yana qapımızdan içəri girən hər bir uşağın gözündəki qorxunu ümidlə əvəz etməyə çalışırıq. Bir uşaq üçün ən böyük güc ona inanan bir böyüyün varlığıdır.",
                "Ümid Yerində biz sadəcə sığınacaq vermirik — hər uşağa səhər oyananda gülümsəməyə səbəb, özünü dəyərli hiss etdiyi bir ailə mühiti yaradırıq."
            ],
            quote: "“Bir uşağın əlindən tutmaq, bütöv bir gələcəyin istiqamətini dəyişmək deməkdir.”"
        },
        en: {
            eyebrow: "OUR COLUMNS • A MOTHER'S WORDS",
            title: "A mother's words: Every child deserves a warm home",
            meta: "Nigar Mansimli • Shelter Founder & Director",
            paragraphs: [
                "Since 1997, we have worked to replace fear with hope in the eyes of every child who walks through our doors. The greatest strength for a child is knowing someone believes in them.",
                "At Ümid Yeri, we offer more than shelter — we build a nurturing family atmosphere where every child wakes up feeling valued and safe."
            ],
            quote: "“Holding one child's hand means changing the direction of an entire future.”"
        }
    },
    "sosial-isci": {
        az: {
            eyebrow: "SƏRBƏST RUBRİKA • SOSİAL İŞÇİ KÖŞƏSİ",
            title: "Sosial işçi köşəsi: Güvən körpüsü qurmaq",
            meta: "Aysel Məmmədova • Baş sosial işçi",
            paragraphs: [
                "İlkin qəbul mərhələsində uşağın hüquqi, sosial və ailə vəziyyəti həssaslıqla araşdırılır. Hər uşaq üçün fərdi inkişaf və müdafiə planı hazırlanır.",
                "Məqsədimiz uşağı yalnız bu gün qorumaq deyil, sənəd, təhsil və sosial bacarıqlarla sabahkı müstəqil həyatına hazırlamaqdır."
            ],
            quote: "“Doğru sosial dəstək vaxtında uzadılan etibarlı əldir.”"
        },
        en: {
            eyebrow: "OUR COLUMNS • SOCIAL WORKER'S CORNER",
            title: "Social worker's corner: Building a bridge of trust",
            meta: "Aysel Mammadova • Lead Social Worker",
            paragraphs: [
                "During initial admission, each child's legal, social, and family background is carefully assessed to build an individualized protection and care plan.",
                "Our goal is not only immediate safety, but equipping every child with documentation, schooling, and social readiness for independent adulthood."
            ],
            quote: "“Effective social work is a steady, trustworthy hand extended at the right moment.”"
        }
    },
    "psixoloq": {
        az: {
            eyebrow: "SƏRBƏST RUBRİKA • PSİXOLOQ KÖŞƏSİ",
            title: "Psixoloq köşəsi: Rəsm və oyunla sağalan qəlblər",
            meta: "Dr. Günel Əliyeva • Uşaq psixoloqu",
            paragraphs: [
                "Çətin həyat təcrübəsi yaşamış uşaqlar hisslərini sözlə ifadə etməkdə çətinlik çəkə bilirlər. Art-terapiya, nağıl terapiyası və fərdi məsləhət seansları onlara daxili tarazlığı bərpa etməyə kömək edir.",
                "Mağazamızda gördüyünüz rəsmlərin və əl işlərinin çoxu məhz bu terapiya saatlarında yaranan ümid hekayələridir."
            ],
            quote: "“Uşaq özünü təhlükəsiz hiss etdikdə, yaradıcılıq onun səsinə çevrilir.”"
        },
        en: {
            eyebrow: "OUR COLUMNS • PSYCHOLOGIST'S CORNER",
            title: "Psychologist's corner: Healing through art and play",
            meta: "Dr. Gunel Aliyeva • Child Psychologist",
            paragraphs: [
                "Children who have experienced hardship often struggle to put emotions into words. Art therapy, storytelling, and individual counseling help restore emotional balance.",
                "Many of the paintings and crafts featured in our charity shop were born right inside these healing creative sessions."
            ],
            quote: "“When a child feels safe, creativity becomes their clearest voice.”"
        }
    },
    "pedaqoq": {
        az: {
            eyebrow: "SƏRBƏST RUBRİKA • PEDAQOQ KÖŞƏSİ",
            title: "Pedaqoq köşəsi: Öyrənmə sevincini qaytarmaq",
            meta: "Rəşad Kərimov • Təhsil koordinatoru",
            paragraphs: [
                "Məktəbdən kənarda qalmış və ya təhsildə geriləmiş uşaqlar üçün sinif otaqlarımızda fərdi dərs proqramları tətbiq edirik. Oxu-yazı, riyaziyyat, xarici dil və informatika dərsləri gündəlik keçirilir.",
                "Kiçik uğurları birlikdə qeyd etmək uşaqlarda özünəinamı və gələcək peşə maraqlarını gücləndirir."
            ],
            quote: "“Təhsil uşağa verilə biləcək ən davamlı azadlıq açarıdır.”"
        },
        en: {
            eyebrow: "OUR COLUMNS • EDUCATOR'S CORNER",
            title: "Educator's corner: Restoring the joy of learning",
            meta: "Rashad Karimov • Education Coordinator",
            paragraphs: [
                "For children who have missed schooling, we run tailored catch-up tutoring alongside daily lessons in literacy, math, languages, and computer skills.",
                "Celebrating every small milestone rebuilds confidence and sparks curiosity about future careers."
            ],
            quote: "“Education is the most lasting key to independence we can give a child.”"
        }
    },
    "usaqlarin-sesi": {
        az: {
            eyebrow: "SƏRBƏST RUBRİKA • UŞAQLARIN SƏSİ",
            title: "Uşaqların səsi: “Mən böyüyəndə rəssam və müəllim olacağam”",
            meta: "Ümid Yeri uşaqlarının xəyalları",
            paragraphs: [
                "10 yaşlı Aylin deyir ki, ən çox bahar rənglərini çəkməyi sevir: “İstəyirəm mənim rəsmlərimi alan insanlar da özlərini xoşbəxt hiss etsinlər.”",
                "14 yaşlı Emil isə emalatxanada taxta işləməyi öyrəndikdən sonra öz əlləri ilə kiçik suvenirlər düzəltməkdən qürur duyduğunu bölüşür."
            ],
            quote: "“Burada bizim səsimizi dinləyirlər və xəyallarımıza dəstək olurlar.”"
        },
        en: {
            eyebrow: "OUR COLUMNS • CHILDREN'S VOICES",
            title: "Children's voices: “When I grow up, I want to be an artist and teacher”",
            meta: "Dreams from the children of Ümid Yeri",
            paragraphs: [
                "10-year-old Aylin loves painting spring landscapes: “I hope whoever brings home my painting feels the same warmth and happiness I felt making it.”",
                "14-year-old Emil shares how learning woodworking gave him pride in crafting small wooden keepsakes with his own hands."
            ],
            quote: "“Here, people listen to us and help our dreams grow.”"
        }
    },
    "heyat-hekayeleri": {
        az: {
            eyebrow: "SƏRBƏST RUBRİKA • HƏYAT HEKAYƏLƏRİ",
            title: "Həyat hekayələri: Sığınacaqdan universitet auditoriyasına",
            meta: "Məzunlarımızın yolu • 1997–2026",
            paragraphs: [
                "1997-ci ildən bu yana sığınacağımıza gələn 3000-dən çox uşağın bir çoxu bu gün ali məktəb tələbəsi, peşəkar usta, idmançı və ya öz ailəsini qurmuş müstəqil gənclərdir.",
                "Onlar bayramlarda yenidən Binədəki Ümid Yerinə qayıdaraq kiçik qardaş-bacılarına öz hekayələri ilə ilham verirlər."
            ],
            quote: "“Keçmişimiz çətin ola bilər, amma gələcəyimizi birlikdə yaza bilərik.”"
        },
        en: {
            eyebrow: "OUR COLUMNS • LIFE STORIES",
            title: "Life stories: From shelter to university halls",
            meta: "Journeys of our alumni • 1997–2026",
            paragraphs: [
                "Among more than 3,000 children cared for since 1997, many former residents are now university students, skilled artisans, athletes, and independent adults.",
                "They often return to our Bina home during holidays to mentor younger residents and share their stories of perseverance."
            ],
            quote: "“Our past may have been hard, but together we can write a hopeful future.”"
        }
    },
    "cemiyyete-aciq-soz": {
        az: {
            eyebrow: "SƏRBƏST RUBRİKA • CƏMİYYƏTƏ AÇIQ SÖZ",
            title: "Cəmiyyətə açıq söz: Hər birimiz uşaqların dayağı ola bilərik",
            meta: "İctimai çağırış",
            paragraphs: [
                "Uşaqların müdafiəsi təkcə bir sığınacağın deyil, bütün cəmiyyətin ortaq məsuliyyətidir. Kiçik bir ianə, uşaqların əl işini almaq və ya könüllü vaxt ayırmaq böyük dəyişiklik yaradır.",
                "Sizin diqqətiniz bir uşağa “sən tək deyilsən” mesajını çatdırır."
            ],
            quote: "“Böyük dəyişikliklər hər zaman kiçik, səmimi addımlarla başlayır.”"
        },
        en: {
            eyebrow: "OUR COLUMNS • A VOICE TO SOCIETY",
            title: "A voice to society: Every one of us can stand behind a child",
            meta: "Community call to action",
            paragraphs: [
                "Protecting children is a shared responsibility across society. A modest donation, purchasing a child's craft, or volunteering your time makes a tangible impact.",
                "Your care sends an unforgettable message to a child: you are not alone."
            ],
            quote: "“Meaningful change always begins with small, sincere steps.”"
        }
    },
    "son-xeberler": {
        az: {
            eyebrow: "SON XƏBƏR • BİNƏ QƏSƏBƏSİ",
            title: "53 yerlik müasir sığınacaq binamızda təhsil və yaradıcılıq imkanları genişlənir",
            meta: "Sığınacaq yeniliyi • 2026",
            paragraphs: [
                "2019-cu ildə Heydər Əliyev Fondunun dəstəyi ilə Xəzər rayonunun Binə qəsəbəsində əsaslı şəkildə yenidən qurulan 53 yerlik ikimərtəbəli binamızda uşaqların təhsil və yaradıcılıq imkanları daha da genişləndirilib.",
                "Yeni dərs ilində informatika kabineti, sinif otaqları, xalçaçılıq və rəssamlıq emalatxanaları daha çox uşağın gündəlik inkişafına xidmət göstərir."
            ],
            quote: "“Müasir şərait və sevgi dolu qayğı uşaqlarımızın sabahına inam verir.”"
        },
        en: {
            eyebrow: "LATEST NEWS • BINA SETTLEMENT",
            title: "Expanding education & creative studios in our 53-bed Bina shelter",
            meta: "Shelter update • 2026",
            paragraphs: [
                "Rebuilt in 2019 in Bina settlement with the support of the Heydar Aliyev Foundation, our modern 53-bed two-story shelter continues to expand its learning and creative programs.",
                "Our computer lab, classrooms, carpet weaving studio, and painting room welcome residents daily for guided skill development."
            ],
            quote: "“Modern facilities combined with loving care give our children confidence for tomorrow.”"
        }
    },
    "layihelerimiz": {
        az: {
            eyebrow: "LAYİHƏLƏRİMİZ • YARADICILIQ VƏ İDMAN",
            title: "“Yeni gələcək üçün”: Xalçaçılıq, rəssamlıq və gimnastika dərnəkləri",
            meta: "Davamlı inkişaf proqramı",
            paragraphs: [
                "“Yeni gələcək üçün” proqramı çərçivəsində sığınacağımızdakı uşaqlar xalçaçılıq, rəssamlıq, toxuculuq və keramika sənətlərinin sirlərinə yiyələnirlər.",
                "Eyni zamanda mərkəzdə fəaliyyət göstərən gimnastika və idman məşğələləri uşaqların sağlam böyüməsinə və komanda ruhunun formalaşmasına dəstək olur."
            ],
            quote: "“Hər yeni bacarıq bir uşağın özünəinamını və gələcək peşə üfüqünü açır.”"
        },
        en: {
            eyebrow: "OUR PROJECTS • CRAFTS & SPORTS",
            title: "“For a Brighter Future”: Carpet weaving, painting & gymnastics",
            meta: "Ongoing development program",
            paragraphs: [
                "Through our “For a Brighter Future” initiative, children at the shelter master traditional carpet weaving, painting, knitting, and ceramics.",
                "Alongside arts, regular gymnastics and sports training nurture healthy growth, discipline, and teamwork."
            ],
            quote: "“Every new skill widens a child's self-belief and future possibilities.”"
        }
    },
    "media-haqqimizda": {
        az: {
            eyebrow: "MEDİA VƏ REPORTAJLAR",
            title: "1997-ci ildən bu yana 3000-dən çox uşağın həyatına toxunan ümid hekayələri",
            meta: "Media arxivi • Ümid Yeri",
            paragraphs: [
                "Azərbaycanın ilk uşaq sığınacaqlarından biri olan “Ümid Yeri” barədə İctimai TV, AzTV, ARB və aparıcı xəbər portallarında onlarla sənədli reportaj və müsahibə yayımlanıb.",
                "Sığınacağın rəhbəri Nigar Mənsimli və kollektivimiz media vasitəsilə cəmiyyəti uşaq hüquqlarının müdafiəsinə və həmrəyliyə dəvət edir."
            ],
            quote: "“Hər paylaşılan hekayə cəmiyyətdə mərhəmət və həmrəyliyi artırır.”"
        },
        en: {
            eyebrow: "MEDIA & PRESS",
            title: "Stories of hope touching over 3,000 children's lives since 1997",
            meta: "Media archive • Ümid Yeri",
            paragraphs: [
                "As one of Azerbaijan's pioneering children's shelters, Ümid Yeri has been featured across national television broadcasts and news outlets.",
                "Director Nigar Mansimli and our team work responsibly with journalists to raise awareness of child protection while safeguarding every resident's privacy."
            ],
            quote: "“Every story shared strengthens empathy and solidarity across our community.”"
        }
    }
};

const TEXTS = {
    az: {
        pageTitle: "Ümid Yeri | Uşaq Sığınacağı və Reabilitasiya Mərkəzi",
        themeToDarkLabel: "Qara rejim",
        themeToDarkAria: "Qara rejimə keç",
        themeToLightLabel: "Ağ rejim",
        themeToLightAria: "Ağ rejimə keç",
        slidePrevAria: "Əvvəlki slayd",
        slideNextAria: "Növbəti slayd",
        itemSingle: "məhsul",
        itemPlural: "məhsul",
        cartEmpty: "Səbətiniz hazırda boşdur. Yuxarıdakı əl işlərindən seçərək uşaqlara dəstək ola bilərsiniz.",
        addedToCart: (name) => `“${name}” səbətə əlavə edildi.`,
        removedFromCart: (name) => `“${name}” səbətdən çıxarıldı.`,
        cartCleared: "Səbət təmizləndi.",
        cartEmptyOrderWarn: "Sifariş vermək üçün əvvəlcə səbətə ən azı bir əl işi əlavə edin.",
        orderConfirmed: (code, total) => `Sifariş sorğunuz (#${code}) qəbul edildi! Ümumi məbləğ: ${total} AZN. Komandamız sizinlə tezliklə əlaqə saxlayacaq.`,
        orderToast: "Sifariş sorğunuz təsdiqləndi!",
        searchEmptyPrompt: "Axtarış üçün söz və ya məhsul adı daxil edin.",
        searchNone: "Uyğun nəticə tapılmadı.",
        searchFound: (idx, total) => `${total} uyğun nəticə tapıldı (${idx}/${total} göstərilir).`,
        donateInvalid: "Zəhmət olmasa düzgün məbləğ daxil edin.",
        donateConfirm: (amt, freq) => `Seçilən ianə: ${amt} AZN (${freq}). Sığınacağımız adından təşəkkür edirik!`,
        inlineConfirm: (amt, freq) => `${amt} AZN (${freq}) birbaşa pul köçürməsi sorğunuz qeydə alındı. Dəstəyiniz üçün təşəkkür edirik!`,
        inlineToast: (amt) => `${amt} AZN dəstək sorğunuz qeydə alındı!`,
        childConfirm: (amt, freq, child) => `${child} üçün ${amt} AZN (${freq}) birbaşa dəstək sorğunuz qeydə alındı.`,
        friendMissing: "Zəhmət olmasa adınızı və əlaqə məlumatınızı daxil edin.",
        friendConfirm: (name, role) => `Təşəkkür edirik, ${name}! “${role}” üzrə Ümid Yeri Dostu müraciətiniz qəbul edildi.`,
        contactSent: "Müraciətiniz qəbul edildi. Sığınacağımızın əməkdaşları tezliklə sizinlə əlaqə saxlayacaqlar.",
        subscribed: "Abunəlik forması qəbul edildi!",
        freqOnce: "Birdəfəlik",
        freqMonthly: "Aylıq",
        donateEyebrow: "DƏSTƏYİNİZ DƏYƏRLİDİR",
        donateTitle: "Ümid Yerinə dəstək olun",
        donateDesc: "İanə məbləğini və ödəniş tezliyini seçin və ya istədiyiniz məbləği daxil edin.",
        donateBtn: "İanəni təsdiqlə →",
        friendEyebrow: "KÖNÜLLÜLÜK VƏ DOSTLUQ",
        friendTitle: "Ümid Yeri Dostu ol",
        friendDesc: "Binə qəsəbəsindəki sığınacağımızda uşaqların inkişafına töhfə vermək üçün dostluq və könüllü formatını seçin.",
        friendRoleLabel: "Dostluq və könüllü dəstək istiqaməti",
        friendNameLabel: "Ad və soyad",
        friendContactLabel: "Telefon və ya e-poçt",
        friendBtn: "Dostluq müraciətini göndər →",
        friendRoles: {
            mentor: "Könüllü mentorluq və dərslər",
            workshop: "Yaradıcılıq və tədbir dəstəyi",
            monthly: "Aylıq dostluq töhfəsi",
            partner: "İcma və tərəfdaşlıq"
        },
        childEyebrow: "BİRBAŞA UŞAQ DƏSTƏYİ",
        childTitle: "Bu uşağa birbaşa dəstək ol",
        childDesc: (child, craft) => `Dəstəyiniz birbaşa ${child} (${craft} müəllifi) üçün təhsil və yaradıcılıq ehtiyaclarına yönləndiriləcək.`,
        childBtn: "Birbaşa dəstəyi təsdiqlə →"
    },
    en: {
        pageTitle: "Ümid Yeri | Children's Shelter & Rehabilitation Center",
        themeToDarkLabel: "Dark mode",
        themeToDarkAria: "Switch to dark mode",
        themeToLightLabel: "Light mode",
        themeToLightAria: "Switch to light mode",
        slidePrevAria: "Previous slide",
        slideNextAria: "Next slide",
        itemSingle: "item",
        itemPlural: "items",
        cartEmpty: "Your cart is currently empty. Choose a handmade craft above to support our children.",
        addedToCart: (name) => `“${name}” was added to your cart.`,
        removedFromCart: (name) => `“${name}” was removed from your cart.`,
        cartCleared: "Cart cleared.",
        cartEmptyOrderWarn: "Please add at least one handmade item to your cart before placing an order.",
        orderConfirmed: (code, total) => `Your order request (#${code}) has been received! Total: ${total} AZN. Our team will contact you shortly.`,
        orderToast: "Order request confirmed!",
        searchEmptyPrompt: "Enter a keyword or product name to search.",
        searchNone: "No matching results found.",
        searchFound: (idx, total) => `${total} matches found (showing ${idx}/${total}).`,
        donateInvalid: "Please enter a valid donation amount.",
        donateConfirm: (amt, freq) => `Selected donation: ${amt} AZN (${freq}). Thank you on behalf of our shelter!`,
        inlineConfirm: (amt, freq) => `Your direct transfer request of ${amt} AZN (${freq}) has been recorded. Thank you for your kindness!`,
        inlineToast: (amt) => `${amt} AZN support request recorded!`,
        childConfirm: (amt, freq, child) => `Your direct support of ${amt} AZN (${freq}) for ${child} has been recorded.`,
        friendMissing: "Please enter your name and contact details.",
        friendConfirm: (name, role) => `Thank you, ${name}! Your Friend of Ümid Yeri application (${role}) has been received.`,
        contactSent: "Your message has been received. Our shelter team will contact you shortly.",
        subscribed: "Subscription confirmed!",
        freqOnce: "One-time",
        freqMonthly: "Monthly",
        donateEyebrow: "YOUR SUPPORT MATTERS",
        donateTitle: "Support Ümid Yeri",
        donateDesc: "Choose a donation amount and frequency, or enter your own custom amount.",
        donateBtn: "Confirm donation →",
        friendEyebrow: "VOLUNTEERING & FRIENDSHIP",
        friendTitle: "Become a Friend of Ümid Yeri",
        friendDesc: "Choose how you would like to support children's growth at our Bina shelter as a friend or volunteer.",
        friendRoleLabel: "Friendship & volunteer support focus",
        friendNameLabel: "Full name",
        friendContactLabel: "Phone or email",
        friendBtn: "Submit friendship application →",
        friendRoles: {
            mentor: "Volunteer mentoring & tutoring",
            workshop: "Creative & event support",
            monthly: "Monthly friend contribution",
            partner: "Community partnership"
        },
        childEyebrow: "DIRECT CHILD SUPPORT",
        childTitle: "Support this child directly",
        childDesc: (child, craft) => `Your contribution goes directly toward education and workshop supplies for ${child} (creator of ${craft}).`,
        childBtn: "Confirm direct support →"
    }
};

function t() {
    return TEXTS[currentLang];
}

function setStatus(key, selector, isError, renderer) {
    statusState[key] = renderer ? { isError, renderer } : null;
    const el = $(selector);
    if (!el) return;
    el.classList.toggle("error", Boolean(isError));
    el.textContent = renderer ? renderer(t()) : "";
}

function refreshStatuses() {
    const slots = [
        ["form", "#formStatus"],
        ["donate", "#donateStatus"],
        ["inlineDonate", "#inlineDonateStatus"],
        ["order", "#orderStatus"],
        ["search", "#searchStatus"]
    ];
    slots.forEach(([key, selector]) => {
        const entry = statusState[key];
        const el = $(selector);
        if (entry && el) {
            el.classList.toggle("error", Boolean(entry.isError));
            el.textContent = entry.renderer(t());
        }
    });
}

// Ağ / Qara Mövzu Keçidi (localStorage ilə yadda saxlanır)
function applyTheme(theme) {
    currentTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", currentTheme);
    try {
        localStorage.setItem("umid_theme", currentTheme);
    } catch (_) {
        // Yaddaş məhdudiyyəti olarsa səssiz davam et
    }
    updateThemeButton();
}

function updateThemeButton() {
    const btn = $("#themeToggle");
    if (!btn) return;
    const isDark = currentTheme === "dark";
    const copy = t();
    btn.setAttribute("aria-pressed", String(isDark));
    btn.setAttribute("aria-label", isDark ? copy.themeToLightAria : copy.themeToDarkAria);
    btn.querySelector(".theme-icon").textContent = isDark ? "☀" : "☾";
    btn.querySelector(".theme-label").textContent = isDark ? copy.themeToLightLabel : copy.themeToDarkLabel;
}

$("#themeToggle").addEventListener("click", () => {
    applyTheme(currentTheme === "light" ? "dark" : "light");
});

// Dil keçidi
function setLang(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    document.title = t().pageTitle;

    $$("[data-az]").forEach((el) => {
        el.innerHTML = el.dataset[lang];
    });

    $$("[data-placeholder-az]").forEach((el) => {
        el.placeholder = lang === "az" ? el.dataset.placeholderAz : el.dataset.placeholderEn;
    });

    $$(".lang").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.lang === lang);
    });

    $("#carouselPrev").setAttribute("aria-label", t().slidePrevAria);
    $("#carouselNext").setAttribute("aria-label", t().slideNextAria);

    updateThemeButton();
    renderCart();
    if ($("#donateModal").classList.contains("open")) {
        renderDonateModalMode();
    }
    if ($("#articleModal").classList.contains("open") && activeArticleId) {
        renderArticleModal(activeArticleId);
    }
    refreshStatuses();
}

$$(".lang").forEach((btn) => {
    btn.addEventListener("click", () => setLang(btn.dataset.lang));
});

// Hero Karusel İdarəetməsi
function goToSlide(index) {
    if (totalSlides === 0) return;
    currentSlide = (index + totalSlides) % totalSlides;
    $("#carouselTrack").style.transform = `translateX(-${currentSlide * 100}%)`;
    $$(".carousel-dot").forEach((dot, i) => {
        const isActive = i === currentSlide;
        dot.classList.toggle("active", isActive);
        dot.setAttribute("aria-selected", String(isActive));
    });
}

function startCarouselAutoplay() {
    stopCarouselAutoplay();
    carouselTimer = setInterval(() => {
        goToSlide(currentSlide + 1);
    }, 5500);
}

function stopCarouselAutoplay() {
    if (carouselTimer) {
        clearInterval(carouselTimer);
        carouselTimer = null;
    }
}

$("#carouselPrev").addEventListener("click", () => {
    goToSlide(currentSlide - 1);
    startCarouselAutoplay();
});

$("#carouselNext").addEventListener("click", () => {
    goToSlide(currentSlide + 1);
    startCarouselAutoplay();
});

$$(".carousel-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
        goToSlide(Number(dot.dataset.slide));
        startCarouselAutoplay();
    });
});

const heroCarousel = $("#heroCarousel");
heroCarousel.addEventListener("mouseenter", stopCarouselAutoplay);
heroCarousel.addEventListener("mouseleave", startCarouselAutoplay);
heroCarousel.addEventListener("focusin", stopCarouselAutoplay);
heroCarousel.addEventListener("focusout", startCarouselAutoplay);

heroCarousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToSlide(currentSlide - 1);
        startCarouselAutoplay();
    } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToSlide(currentSlide + 1);
        startCarouselAutoplay();
    }
});

// Toxunuş / sürüşdürmə (Swipe) dəstəyi
let touchStartX = 0;
let touchStartY = 0;
heroCarousel.addEventListener("touchstart", (e) => {
    if (!e.touches[0]) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}, { passive: true });

heroCarousel.addEventListener("touchend", (e) => {
    if (!e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        goToSlide(dx < 0 ? currentSlide + 1 : currentSlide - 1);
        startCarouselAutoplay();
    }
}, { passive: true });

// Mobil menyu
$("#hamburger").addEventListener("click", () => {
    const isOpen = $("#nav").classList.toggle("open");
    $("#hamburger").setAttribute("aria-expanded", String(isOpen));
});

// Bütün daxili anchor keçidlərini dəqiq və hamar idarə et (#haqqimizda daxil olmaqla)
const navLinks = [...$$("#nav a[href^='#']")];

function setActiveNavByHref(href) {
    navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === href);
    });
}

$$("a[href^='#']").forEach((link) => {
    if (link.hasAttribute("data-article")) return;
    link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        $("#nav").classList.remove("open");
        $("#hamburger").setAttribute("aria-expanded", "false");

        const headerHeight = $(".header")?.offsetHeight || 92;
        const targetTop = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight - 10);

        if (navLinks.some((n) => n.getAttribute("href") === href)) {
            setActiveNavByHref(href);
            scrollSpyLockedUntil = Date.now() + 800;
        }

        window.scrollTo({ top: targetTop, behavior: "smooth" });
    });
});

// Scroll Spy: Səhifə sürüşdürülərkən görünən bölməyə uyğun aktiv linki seç
const trackedSections = navLinks
    .map((link) => {
        const href = link.getAttribute("href");
        const target = document.querySelector(href);
        return target ? { href, link, target } : null;
    })
    .filter(Boolean);

let scrollTicking = false;
function updateActiveNavOnScroll() {
    scrollTicking = false;
    if (Date.now() < scrollSpyLockedUntil) return;

    const headerHeight = $(".header")?.offsetHeight || 92;
    const triggerY = window.scrollY + headerHeight + 70;
    const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

    if (nearBottom) {
        const contactEntry = trackedSections.find((s) => s.target.id === "elaqe");
        if (contactEntry) {
            setActiveNavByHref(contactEntry.href);
            return;
        }
    }

    let matched = trackedSections[0] || null;
    for (const entry of trackedSections) {
        const top = entry.target.getBoundingClientRect().top + window.scrollY;
        const bottom = top + entry.target.offsetHeight;
        if (triggerY >= top && triggerY < bottom) {
            matched = entry;
            break;
        }
        if (top <= triggerY) {
            matched = entry;
        }
    }

    if (matched) {
        setActiveNavByHref(matched.href);
    }
}

window.addEventListener("scroll", () => {
    if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateActiveNavOnScroll);
    }
}, { passive: true });

// Axtarış paneli
function toggleSearchPanel(forceState) {
    const panel = $("#searchPanel");
    const nextState = typeof forceState === "boolean" ? forceState : !panel.classList.contains("open");
    panel.classList.toggle("open", nextState);
    $("#searchToggle").setAttribute("aria-expanded", String(nextState));

    if (nextState) {
        setTimeout(() => $("#searchInput").focus(), 30);
    }
}

function getSearchCandidates() {
    const items = [];
    $$("#magaza .product-card").forEach((card) => {
        items.push({ el: card, text: card.textContent.toLowerCase() });
    });
    $$(".work-card, .news-card, .rubric-grid a, .journey-list li, .stat, .direct-transfer-card, .about-copy").forEach((el) => {
        items.push({ el, text: el.textContent.toLowerCase() });
    });
    $$("main h1, main h2, main p").forEach((el) => {
        if (
            !el.closest(".product-card") &&
            !el.closest(".work-card") &&
            !el.closest(".news-card") &&
            !el.closest(".cart-summary-card") &&
            !el.closest(".direct-transfer-card") &&
            !el.closest(".about-copy") &&
            !el.closest(".carousel-slide")
        ) {
            items.push({ el, text: el.textContent.toLowerCase() });
        }
    });
    return items;
}

function performSearch() {
    const q = $("#searchInput").value.toLowerCase().trim();

    if (!q) {
        setStatus("search", "#searchStatus", true, (copy) => copy.searchEmptyPrompt);
        $("#searchInput").focus();
        return;
    }

    if (q === lastSearchQuery && lastSearchMatches.length > 0) {
        lastSearchIndex = (lastSearchIndex + 1) % lastSearchMatches.length;
    } else {
        lastSearchQuery = q;
        lastSearchMatches = getSearchCandidates()
            .filter((item) => item.text.includes(q))
            .map((item) => item.el);
        lastSearchIndex = 0;
    }

    if (lastSearchMatches.length === 0) {
        setStatus("search", "#searchStatus", true, (copy) => copy.searchNone);
        toast(t().searchNone);
        return;
    }

    const matchEl = lastSearchMatches[lastSearchIndex];
    if (matchEl.classList.contains("product-card") && matchEl.classList.contains("is-hidden")) {
        applyCategoryFilter("all");
    }

    matchEl.scrollIntoView({ behavior: "smooth", block: "center" });
    matchEl.classList.remove("search-highlight");
    void matchEl.offsetWidth;
    matchEl.classList.add("search-highlight");

    const shownIndex = lastSearchIndex + 1;
    const totalCount = lastSearchMatches.length;
    setStatus("search", "#searchStatus", false, (copy) => copy.searchFound(shownIndex, totalCount));
}

$("#searchToggle").addEventListener("click", () => toggleSearchPanel());
$("#searchGo").addEventListener("click", performSearch);
$("#searchInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        performSearch();
    }
});

// Səhifə içi Birbaşa Dəstək və Pul Köçürməsi bloku
$$(".inline-amt-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        $$(".inline-amt-btn").forEach((b) => b.classList.remove("chosen"));
        btn.classList.add("chosen");
        inlineAmount = Number(btn.dataset.value);
        $("#inlineOtherAmount").value = "";
    });
});

$("#inlineOtherAmount").addEventListener("input", (e) => {
    if (e.target.value) {
        inlineAmount = Number(e.target.value);
        $$(".inline-amt-btn").forEach((b) => b.classList.remove("chosen"));
    } else {
        const chosen = $(".inline-amt-btn.chosen");
        inlineAmount = chosen ? Number(chosen.dataset.value) : 0;
    }
});

$("#inlineDonateBtn").addEventListener("click", () => {
    const val = Number(inlineAmount);
    if (!(val > 0)) {
        setStatus("inlineDonate", "#inlineDonateStatus", true, (copy) => copy.donateInvalid);
        toast(t().donateInvalid);
        return;
    }
    const freqInput = document.querySelector('input[name="inlineKind"]:checked');
    const isMonthly = Boolean(freqInput && freqInput.value === "monthly");
    setStatus("inlineDonate", "#inlineDonateStatus", false, (copy) =>
        copy.inlineConfirm(val, isMonthly ? copy.freqMonthly : copy.freqOnce)
    );
    toast(t().inlineToast(val));
});

// Mağaza kateqoriya filtrləri
function applyCategoryFilter(category) {
    activeFilter = category;
    $$(".filter-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.filter === category);
    });
    $$(".product-card").forEach((card) => {
        const show = category === "all" || card.dataset.category === category;
        card.classList.toggle("is-hidden", !show);
    });
}

$$(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyCategoryFilter(btn.dataset.filter));
});

// Səbət idarəetməsi
function getCartTotals() {
    let count = 0;
    let total = 0;
    cart.forEach((qty, id) => {
        const p = PRODUCTS[id];
        if (p) {
            count += qty;
            total += p.price * qty;
        }
    });
    return { count, total };
}

function buildCartRowHTML(id, qty) {
    const product = PRODUCTS[id];
    const info = product[currentLang];
    const subtotal = product.price * qty;
    return `
        <div class="cart-item-row" data-cart-id="${id}">
            <div class="cart-item-info">
                <strong>${info.name}</strong>
                <small>${info.child} • ${product.price} AZN</small>
            </div>
            <div class="cart-item-controls">
                <button type="button" class="qty-btn" data-cart-action="dec" data-id="${id}" aria-label="Azalt">−</button>
                <span class="cart-qty-val">${qty}</span>
                <button type="button" class="qty-btn" data-cart-action="inc" data-id="${id}" aria-label="Artır">+</button>
                <strong class="cart-item-subtotal">${subtotal} AZN</strong>
                <button type="button" class="remove-item-btn" data-cart-action="remove" data-id="${id}" aria-label="Sil">×</button>
            </div>
        </div>
    `;
}

function renderCart() {
    const { count, total } = getCartTotals();
    $("#cartBadge").textContent = String(count);
    const unit = count === 1 ? t().itemSingle : t().itemPlural;
    $("#cartCountLabel").textContent = `${count} ${unit}`;
    $("#cartTotalLabel").textContent = `${total} AZN`;
    $("#cartModalTotal").textContent = `${total} AZN`;

    const inlineEl = $("#cartInlineList");
    const modalEl = $("#cartModalItems");

    if (cart.size === 0) {
        const emptyHTML = `<p class="cart-empty-msg">${t().cartEmpty}</p>`;
        inlineEl.innerHTML = emptyHTML;
        modalEl.innerHTML = emptyHTML;
        $("#clearCartBtn").disabled = true;
    } else {
        const rows = [...cart.entries()].map(([id, qty]) => buildCartRowHTML(id, qty)).join("");
        inlineEl.innerHTML = rows;
        modalEl.innerHTML = rows;
        $("#clearCartBtn").disabled = false;
    }
}

function handleCartAction(action, id) {
    const product = PRODUCTS[id];
    if (!product) return;
    const currentQty = cart.get(id) || 0;

    if (action === "inc") {
        cart.set(id, currentQty + 1);
    } else if (action === "dec") {
        if (currentQty <= 1) {
            cart.delete(id);
            toast(t().removedFromCart(product[currentLang].name));
        } else {
            cart.set(id, currentQty - 1);
        }
    } else if (action === "remove") {
        cart.delete(id);
        toast(t().removedFromCart(product[currentLang].name));
    }
    renderCart();
}

$("#cartInlineList").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cart-action]");
    if (btn) handleCartAction(btn.dataset.cartAction, btn.dataset.id);
});

$("#cartModalItems").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cart-action]");
    if (btn) handleCartAction(btn.dataset.cartAction, btn.dataset.id);
});

$$(".btn-add-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
        const id = btn.dataset.productId;
        const product = PRODUCTS[id];
        if (!product) return;
        cart.set(id, (cart.get(id) || 0) + 1);
        renderCart();
        toast(t().addedToCart(product[currentLang].name));
    });
});

$("#clearCartBtn").addEventListener("click", () => {
    if (cart.size === 0) return;
    cart.clear();
    renderCart();
    toast(t().cartCleared);
});

// Səbət və sifariş modalı
function openCartModal() {
    setStatus("order", "#orderStatus", false, null);
    renderCart();
    $("#cartModal").classList.add("open");
}

$("#openCartBtn").addEventListener("click", openCartModal);
$("#openOrderModalBtn").addEventListener("click", openCartModal);

$("#orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const { count, total } = getCartTotals();

    if (count === 0) {
        setStatus("order", "#orderStatus", true, (copy) => copy.cartEmptyOrderWarn);
        toast(t().cartEmptyOrderWarn);
        return;
    }

    const orderCode = `UY-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const orderTotal = total;
    setStatus("order", "#orderStatus", false, (copy) => copy.orderConfirmed(orderCode, orderTotal));

    cart.clear();
    renderCart();
    e.target.reset();
    toast(t().orderToast);
});

// İanə / Ümid Yeri Dostu / Birbaşa Uşaq Dəstəyi modalı
function renderDonateModalMode() {
    const copy = t();
    const friendWrap = $("#friendOptionsWrap");
    const amountsWrap = $("#donateAmountsWrap");

    if (modalMode === "friend") {
        $("#donateModalEyebrow").textContent = copy.friendEyebrow;
        $("#donateModalTitle").textContent = copy.friendTitle;
        $("#donateModalDesc").textContent = copy.friendDesc;
        $("#friendRoleLabel").textContent = copy.friendRoleLabel;
        $("#friendNameLabel").textContent = copy.friendNameLabel;
        $("#friendContactLabel").textContent = copy.friendContactLabel;
        $("#donateNext").textContent = copy.friendBtn;

        $$(".friend-role-btn").forEach((btn) => {
            btn.textContent = copy.friendRoles[btn.dataset.role];
            btn.classList.toggle("chosen", btn.dataset.role === selectedFriendRole);
        });

        friendWrap.hidden = false;
        amountsWrap.hidden = selectedFriendRole !== "monthly";
    } else if (modalMode === "child" && activeChildProductId && PRODUCTS[activeChildProductId]) {
        const pInfo = PRODUCTS[activeChildProductId][currentLang];
        $("#donateModalEyebrow").textContent = copy.childEyebrow;
        $("#donateModalTitle").textContent = copy.childTitle;
        $("#donateModalDesc").textContent = copy.childDesc(pInfo.child, pInfo.name);
        $("#donateNext").textContent = copy.childBtn;
        friendWrap.hidden = true;
        amountsWrap.hidden = false;
    } else {
        $("#donateModalEyebrow").textContent = copy.donateEyebrow;
        $("#donateModalTitle").textContent = copy.donateTitle;
        $("#donateModalDesc").textContent = copy.donateDesc;
        $("#donateNext").textContent = copy.donateBtn;
        friendWrap.hidden = true;
        amountsWrap.hidden = false;
    }
}

function openDonateModal(mode = "donate", productId = null) {
    modalMode = mode;
    activeChildProductId = productId;
    setStatus("donate", "#donateStatus", false, null);
    renderDonateModalMode();
    $("#donateModal").classList.add("open");
}

function closeAllModals() {
    $$(".modal.open").forEach((m) => m.classList.remove("open"));
}

$$("[data-open-donate]").forEach((btn) => {
    btn.addEventListener("click", () => openDonateModal("donate"));
});

$$("[data-open-friend]").forEach((btn) => {
    btn.addEventListener("click", () => openDonateModal("friend"));
});

$$(".btn-direct-child").forEach((btn) => {
    btn.addEventListener("click", () => openDonateModal("child", btn.dataset.productId));
});

$$("[data-close]").forEach((btn) => {
    btn.addEventListener("click", closeAllModals);
});

$$(".friend-role-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        selectedFriendRole = btn.dataset.role;
        setStatus("donate", "#donateStatus", false, null);
        renderDonateModalMode();
    });
});

$$(".amounts button").forEach((btn) => {
    btn.addEventListener("click", () => {
        $$(".amounts button").forEach((b) => b.classList.remove("chosen"));
        btn.classList.add("chosen");
        amount = Number(btn.dataset.value);
        $("#otherAmount").value = "";
    });
});

$("#otherAmount").addEventListener("input", (e) => {
    if (e.target.value) {
        amount = Number(e.target.value);
        $$(".amounts button").forEach((b) => b.classList.remove("chosen"));
    } else {
        const chosen = $(".amounts button.chosen");
        amount = chosen ? Number(chosen.dataset.value) : 0;
    }
});

$("#donateNext").addEventListener("click", () => {
    const freqInput = document.querySelector('input[name="kind"]:checked');
    const isMonthly = Boolean(freqInput && freqInput.value === "monthly");

    if (modalMode === "friend") {
        const name = $("#friendNameInput").value.trim();
        const contact = $("#friendContactInput").value.trim();
        if (!name || !contact) {
            setStatus("donate", "#donateStatus", true, (copy) => copy.friendMissing);
            return;
        }
        const roleKey = selectedFriendRole;
        setStatus("donate", "#donateStatus", false, (copy) =>
            copy.friendConfirm(name, copy.friendRoles[roleKey])
        );
        toast(t().friendConfirm(name, t().friendRoles[roleKey]));
        $("#friendNameInput").value = "";
        $("#friendContactInput").value = "";
        return;
    }

    const val = Number(amount);
    if (!(val > 0)) {
        setStatus("donate", "#donateStatus", true, (copy) => copy.donateInvalid);
        return;
    }

    if (modalMode === "child" && activeChildProductId && PRODUCTS[activeChildProductId]) {
        const productId = activeChildProductId;
        setStatus("donate", "#donateStatus", false, (copy) =>
            copy.childConfirm(val, isMonthly ? copy.freqMonthly : copy.freqOnce, PRODUCTS[productId][currentLang].child)
        );
        toast(t().childConfirm(val, isMonthly ? t().freqMonthly : t().freqOnce, PRODUCTS[productId][currentLang].child));
    } else {
        setStatus("donate", "#donateStatus", false, (copy) =>
            copy.donateConfirm(val, isMonthly ? copy.freqMonthly : copy.freqOnce)
        );
        toast(t().inlineToast(val));
    }
});

// Fəaliyyət, Rubrika və Media oxu modalı
function renderArticleModal(articleId) {
    const data = ARTICLES[articleId];
    if (!data) return;
    const item = data[currentLang];
    $("#articleModalEyebrow").textContent = item.eyebrow;
    $("#articleModalTitle").textContent = item.title;
    $("#articleModalMeta").textContent = item.meta;
    $("#articleModalBody").innerHTML = item.paragraphs.map((p) => `<p>${p}</p>`).join("");
    $("#articleModalQuote").textContent = item.quote;
}

function openArticleModal(articleId) {
    if (!ARTICLES[articleId]) return;
    activeArticleId = articleId;
    renderArticleModal(articleId);
    $("#articleModal").classList.add("open");
}

$$("[data-article]").forEach((el) => {
    el.addEventListener("click", (e) => {
        e.preventDefault();
        openArticleModal(el.dataset.article);
    });
});

$("#articleSupportBtn").addEventListener("click", () => {
    closeAllModals();
    openDonateModal("donate");
});

// Escape düyməsi ilə açıq modal, axtarış və ya mobil menyunu bağlama
document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;

    if ($(".modal.open")) {
        closeAllModals();
        return;
    }
    if ($("#searchPanel").classList.contains("open")) {
        toggleSearchPanel(false);
        return;
    }
    if ($("#nav").classList.contains("open")) {
        $("#nav").classList.remove("open");
        $("#hamburger").setAttribute("aria-expanded", "false");
    }
});

// Əlaqə forması
$("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    setStatus("form", "#formStatus", false, (copy) => copy.contactSent);
    e.target.reset();
});

// Abunəlik forması
$("#subscribeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    toast(t().subscribed);
    e.target.reset();
});

// Bildiriş
let toastTimer = null;
function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        el.classList.remove("show");
    }, 2600);
}

// İlkin vəziyyət
let savedTheme = "light";
try {
    savedTheme = localStorage.getItem("umid_theme") || "light";
} catch (_) {
    savedTheme = "light";
}
applyTheme(savedTheme);
setLang("az");
goToSlide(0);
startCarouselAutoplay();
updateActiveNavOnScroll();
