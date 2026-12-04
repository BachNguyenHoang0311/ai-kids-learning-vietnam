import type { CreatureSoundKind, ExploreCategoryDef, ExploreItem } from '../types';
import { FEATURES } from '../config/features';

/**
 * Explore World content. Vietnamese is the primary language (name + short fact, read aloud in
 * Vietnamese); the English word is shown as a secondary caption so every card also doubles
 * as English vocabulary practice.
 */
function item(
  id: string,
  emoji: string,
  nameVi: string,
  factVi: string,
  nameEn: string,
  opts?: { nameHi?: string; soundKind?: CreatureSoundKind }
): ExploreItem {
  return { id, emoji, nameVi, factVi, nameEn, ...opts };
}

const ANIMALS_FARM: ExploreItem[] = [
  item('cow', '🐄', 'Con bò', 'Cho chúng ta sữa', 'Cow', { nameHi: 'गाय', soundKind: 'cow' }),
  item('chicken', '🐔', 'Con gà', 'Đẻ trứng mỗi ngày', 'Chicken', { nameHi: 'मुर्गी', soundKind: 'chicken' }),
  item('sheep', '🐑', 'Con cừu', 'Cho chúng ta lông để làm len', 'Sheep', { nameHi: 'भेड़', soundKind: 'sheep' }),
  item('goat', '🐐', 'Con dê', 'Rất thích leo trèo', 'Goat', { nameHi: 'बकरी' }),
  item('horse', '🐎', 'Con ngựa', 'Chạy rất nhanh', 'Horse', { nameHi: 'घोड़ा' }),
  item('duck', '🦆', 'Con vịt', 'Bơi giỏi dưới ao', 'Duck', { soundKind: 'duck' }),
];

const ANIMALS_WILD: ExploreItem[] = [
  item('lion', '🦁', 'Sư tử', 'Chúa tể rừng xanh', 'Lion', { nameHi: 'शेर' }),
  item('tiger', '🐯', 'Con hổ', 'Có bộ lông vằn cam và đen', 'Tiger', { nameHi: 'बाघ' }),
  item('elephant', '🐘', 'Con voi', 'Con vật to nhất trên cạn', 'Elephant', { nameHi: 'हाथी' }),
  item('giraffe', '🦒', 'Hươu cao cổ', 'Có cái cổ rất dài', 'Giraffe', { nameHi: 'जिराफ़' }),
  item('bear', '🐻', 'Con gấu', 'Ngủ suốt mùa đông', 'Bear', { nameHi: 'भालू' }),
  item('monkey', '🐒', 'Con khỉ', 'Leo cây rất giỏi', 'Monkey'),
];

const ANIMALS_PETS: ExploreItem[] = [
  item('dog', '🐶', 'Con chó', 'Người bạn trung thành', 'Dog', { nameHi: 'कुत्ता', soundKind: 'dog' }),
  item('cat', '🐱', 'Con mèo', 'Thích nằm sưởi nắng', 'Cat', { nameHi: 'बिल्ली', soundKind: 'cat' }),
  item('rabbit', '🐰', 'Con thỏ', 'Nhảy tưng tưng', 'Rabbit', { nameHi: 'खरगोश' }),
  item('fish', '🐠', 'Con cá', 'Sống dưới nước', 'Fish'),
  item('bird', '🐦', 'Con chim', 'Hót líu lo', 'Bird'),
];

const VEHICLES_ROAD: ExploreItem[] = [
  item('car', '🚗', 'Ô tô', 'Đưa chúng ta đi khắp nơi', 'Car'),
  item('motorbike', '🛵', 'Xe máy', 'Rất nhiều trên đường phố Việt Nam', 'Motorbike'),
  item('bicycle', '🚲', 'Xe đạp', 'Đạp bằng chân, không cần xăng', 'Bicycle'),
  item('bus', '🚌', 'Xe buýt', 'Chở được nhiều người cùng lúc', 'Bus'),
  item('ambulance', '🚑', 'Xe cứu thương', 'Đưa người ốm đến bệnh viện', 'Ambulance'),
  item('firetruck', '🚒', 'Xe cứu hỏa', 'Dập tắt đám cháy', 'Fire truck'),
  item('tractor', '🚜', 'Máy cày', 'Giúp bác nông dân làm ruộng', 'Tractor'),
];
const VEHICLES_RAIL: ExploreItem[] = [item('train', '🚂', 'Tàu hỏa', 'Chạy trên đường ray', 'Train')];
const VEHICLES_AIR: ExploreItem[] = [
  item('airplane', '✈️', 'Máy bay', 'Bay cao trên bầu trời', 'Airplane'),
  item('helicopter', '🚁', 'Trực thăng', 'Có cánh quạt quay trên nóc', 'Helicopter'),
];
const VEHICLES_WATER: ExploreItem[] = [
  item('ship', '🚢', 'Tàu thủy', 'Đi trên biển rộng', 'Ship'),
  item('boat', '🛶', 'Con thuyền', 'Chèo trên sông', 'Boat'),
];

const NATURE_ITEMS: ExploreItem[] = [
  item('tree', '🌳', 'Cây xanh', 'Cho bóng mát và không khí trong lành', 'Tree'),
  item('flower', '🌸', 'Bông hoa', 'Thơm và đẹp', 'Flower'),
  item('plant', '🌱', 'Mầm cây', 'Lớn lên từng ngày', 'Plant'),
  item('sun-nature', '☀️', 'Mặt trời', 'Cho ánh sáng và hơi ấm', 'Sun'),
  item('moon-nature', '🌙', 'Mặt trăng', 'Tỏa sáng dịu dàng ban đêm', 'Moon'),
  item('star-nature', '⭐', 'Ngôi sao', 'Lấp lánh trên trời đêm', 'Star'),
  item('cloud', '☁️', 'Đám mây', 'Trôi bồng bềnh trên trời', 'Cloud'),
  item('rain', '🌧️', 'Cơn mưa', 'Nước rơi xuống từ đám mây', 'Rain'),
  item('rainbow', '🌈', 'Cầu vồng', 'Nhiều màu sắc sau cơn mưa', 'Rainbow'),
];

const WEATHER_ITEMS: ExploreItem[] = [
  item('sunny', '☀️', 'Trời nắng', 'Một ngày sáng và ấm', 'Sunny'),
  item('cloudy', '☁️', 'Trời nhiều mây', 'Mây che kín bầu trời', 'Cloudy'),
  item('rainy', '🌧️', 'Trời mưa', 'Nhớ mang ô nhé', 'Rainy'),
  item('stormy', '⛈️', 'Trời giông', 'Có sấm và chớp', 'Stormy'),
  item('windy', '🌬️', 'Trời gió', 'Gió thổi lá bay', 'Windy'),
];
const SEASONS_ITEMS: ExploreItem[] = [
  item('spring', '🌸', 'Mùa xuân', 'Hoa đua nhau nở', 'Spring'),
  item('summer', '☀️', 'Mùa hạ', 'Những ngày nắng nóng', 'Summer'),
  item('autumn', '🍂', 'Mùa thu', 'Lá vàng rơi', 'Autumn'),
  item('winter', '❄️', 'Mùa đông', 'Trời lạnh, nhớ mặc áo ấm', 'Winter'),
];

const BODY_ITEMS: ExploreItem[] = [
  item('eyes', '👀', 'Đôi mắt', 'Giúp chúng ta nhìn', 'Eyes'),
  item('ears', '👂', 'Đôi tai', 'Giúp chúng ta nghe', 'Ears'),
  item('nose', '👃', 'Cái mũi', 'Giúp chúng ta ngửi', 'Nose'),
  item('mouth', '👄', 'Cái miệng', 'Giúp chúng ta ăn và nói', 'Mouth'),
  item('hands', '🖐️', 'Bàn tay', 'Giúp chúng ta cầm nắm', 'Hands'),
  item('feet', '🦶', 'Bàn chân', 'Giúp chúng ta đi và chạy', 'Feet'),
  item('heart', '❤️', 'Trái tim', 'Đập thình thịch trong ngực', 'Heart'),
  item('brain', '🧠', 'Bộ não', 'Giúp chúng ta suy nghĩ và học', 'Brain'),
];

const JOBS_ITEMS: ExploreItem[] = [
  item('doctor', '👩‍⚕️', 'Bác sĩ', 'Chữa bệnh cho mọi người', 'Doctor'),
  item('teacher', '👨‍🏫', 'Thầy cô giáo', 'Dạy chúng ta điều mới', 'Teacher'),
  item('firefighter', '👨‍🚒', 'Lính cứu hỏa', 'Dập lửa an toàn', 'Firefighter'),
  item('police', '👮', 'Chú công an', 'Giữ an toàn cho đường phố', 'Police officer'),
  item('farmer', '👨‍🌾', 'Nông dân', 'Trồng lúa và rau cho chúng ta', 'Farmer'),
  item('chef', '👨‍🍳', 'Đầu bếp', 'Nấu những món ăn ngon', 'Chef'),
  item('engineer', '👷', 'Kỹ sư', 'Xây nhà và sửa máy móc', 'Engineer'),
  item('pilot', '🧑‍✈️', 'Phi công', 'Lái máy bay', 'Pilot'),
];

const FOOD_FRUITS: ExploreItem[] = [
  item('apple-food', '🍎', 'Quả táo', 'Giòn và ngọt', 'Apple', { nameHi: 'सेब' }),
  item('banana-food', '🍌', 'Quả chuối', 'Mềm và màu vàng', 'Banana', { nameHi: 'केला' }),
  item('mango-food', '🥭', 'Quả xoài', 'Mọng nước và ngọt', 'Mango', { nameHi: 'आम' }),
  item('orange-food', '🍊', 'Quả cam', 'Có nhiều vitamin C', 'Orange', { nameHi: 'संतरा' }),
  item('watermelon-food', '🍉', 'Dưa hấu', 'Mát lạnh ngày hè', 'Watermelon', { nameHi: 'तरबूज़' }),
  item('coconut-food', '🥥', 'Quả dừa', 'Có nước ngọt mát bên trong', 'Coconut'),
];
const FOOD_VEGGIES: ExploreItem[] = [
  item('carrot', '🥕', 'Cà rốt', 'Giòn và màu cam', 'Carrot', { nameHi: 'गाजर' }),
  item('potato', '🥔', 'Khoai tây', 'Mọc dưới đất', 'Potato', { nameHi: 'आलू' }),
  item('tomato-food', '🍅', 'Cà chua', 'Tròn và đỏ', 'Tomato', { nameHi: 'टमाटर' }),
  item('corn', '🌽', 'Bắp ngô', 'Hạt vàng xếp thẳng hàng', 'Corn'),
  item('cabbage', '🥬', 'Rau cải', 'Lá xanh, tốt cho sức khỏe', 'Leafy greens', { nameHi: 'पालक' }),
];

// Kept light and celebratory — flag, festivals, food, landmarks and greetings — nothing
// political or historically complex.
const VIETNAM_ITEMS: ExploreItem[] = [
  item('vn-flag', '🇻🇳', 'Lá cờ Việt Nam', 'Nền đỏ, ngôi sao vàng', 'Vietnamese flag'),
  item('vn-hello', '👋', 'Xin chào', 'Lời chào thân thiện', 'Hello'),
  item('vn-hanoi', '🏙️', 'Hà Nội', 'Thủ đô của Việt Nam', 'Hanoi'),
  item('vn-hcmc', '🏙️', 'Thành phố Hồ Chí Minh', 'Thành phố đông dân nhất', 'Ho Chi Minh City'),
  item('vn-halong', '🏝️', 'Vịnh Hạ Long', 'Có rất nhiều đảo đá đẹp', 'Ha Long Bay'),
  item('vn-tet', '🧧', 'Tết Nguyên Đán', 'Cả nhà sum vui, nhận lì xì', 'Lunar New Year'),
  item('vn-trung-thu', '🏮', 'Tết Trung thu', 'Rước đèn và phá cỗ', 'Mid-Autumn Festival'),
  item('vn-ao-dai', '👘', 'Áo dài', 'Trang phục truyền thống', 'Ao dai'),
  item('vn-non-la', '👒', 'Nón lá', 'Che nắng che mưa', 'Conical hat'),
  item('vn-pho', '🍜', 'Phở', 'Món ăn nổi tiếng của Việt Nam', 'Pho'),
  item('vn-lotus', '🪷', 'Hoa sen', 'Mọc trong đầm, thơm ngát', 'Lotus'),
];

// Legacy content from the upstream project, hidden unless FEATURES.legacyHindi is on.
const INDIA_ITEMS: ExploreItem[] = [
  item('flag', '🇮🇳', 'Lá cờ Ấn Độ', 'Màu cam, trắng và xanh lá', 'Indian flag'),
  item('diwali', '🪔', 'Lễ hội Diwali', 'Lễ hội ánh sáng', 'Diwali'),
  item('holi', '🎨', 'Lễ hội Holi', 'Lễ hội sắc màu', 'Holi'),
  item('namaste', '🙏', 'Namaste', 'Lời chào ở Ấn Độ', 'Namaste'),
  item('delhi', '🏙️', 'Delhi', 'Thủ đô của Ấn Độ', 'Delhi'),
];

const WORLD_ITEMS: ExploreItem[] = [
  item('vietnam-w', '🇻🇳', 'Việt Nam', 'Đất nước của chúng mình', 'Vietnam'),
  item('japan', '🇯🇵', 'Nhật Bản', 'Xứ sở hoa anh đào', 'Japan'),
  item('korea', '🇰🇷', 'Hàn Quốc', 'Đất nước có món kim chi', 'Korea'),
  item('usa', '🇺🇸', 'Hoa Kỳ', 'Một đất nước rất rộng lớn', 'USA'),
  item('uk', '🇬🇧', 'Vương quốc Anh', 'Nơi có tháp đồng hồ Big Ben', 'UK'),
  item('australia', '🇦🇺', 'Úc', 'Quê hương của chuột túi', 'Australia'),
  item('france', '🇫🇷', 'Pháp', 'Có tháp Eiffel nổi tiếng', 'France'),
];

const SPACE_ITEMS: ExploreItem[] = [
  item('sun-space', '☀️', 'Mặt Trời', 'Một ngôi sao khổng lồ', 'Sun'),
  item('earth', '🌍', 'Trái Đất', 'Hành tinh của chúng ta', 'Earth'),
  item('moon-space', '🌙', 'Mặt Trăng', 'Quay quanh Trái Đất', 'Moon'),
  item('mars', '🔴', 'Sao Hỏa', 'Hành tinh màu đỏ', 'Mars'),
  item('saturn', '🪐', 'Sao Thổ', 'Có những vành đai rất đẹp', 'Saturn'),
  item('stars-space', '⭐', 'Các vì sao', 'Lấp lánh ở rất xa', 'Stars'),
  item('rocket', '🚀', 'Tên lửa', 'Bay vút lên vũ trụ', 'Rocket'),
];

const SCIENCE_ITEMS: ExploreItem[] = [
  item('day', '☀️', 'Ban ngày', 'Trời sáng, mặt trời mọc', 'Day'),
  item('night', '🌙', 'Ban đêm', 'Trời tối, đến giờ đi ngủ', 'Night'),
  item('hot', '🔥', 'Nóng', 'Ấm nóng như ngọn lửa', 'Hot'),
  item('cold', '❄️', 'Lạnh', 'Lạnh như nước đá', 'Cold'),
  item('floating', '🛟', 'Nổi', 'Ở trên mặt nước', 'Floating'),
  item('sinking', '🪨', 'Chìm', 'Rơi xuống dưới nước', 'Sinking'),
  item('living', '🐶', 'Vật sống', 'Lớn lên, thở và di chuyển', 'Living'),
  item('nonliving', '🪑', 'Đồ vật', 'Không lớn lên, không thở', 'Non-living'),
];

const ALL_CATEGORIES: ExploreCategoryDef[] = [
  {
    id: 'animals',
    title: '🐘 Thế giới động vật',
    subtitle: 'Vật nuôi trong nhà, trang trại và rừng xanh',
    groups: [
      { id: 'farm', label: 'Trang trại', emoji: '🐄', items: ANIMALS_FARM },
      { id: 'wild', label: 'Rừng xanh', emoji: '🦁', items: ANIMALS_WILD },
      { id: 'pets', label: 'Thú cưng', emoji: '🐶', items: ANIMALS_PETS },
    ],
  },
  {
    id: 'vehicles',
    title: '🚗 Phương tiện giao thông',
    subtitle: 'Đường bộ, đường sắt, đường hàng không và đường thủy',
    groups: [
      { id: 'road', label: 'Đường bộ', emoji: '🚗', items: VEHICLES_ROAD },
      { id: 'rail', label: 'Đường sắt', emoji: '🚂', items: VEHICLES_RAIL },
      { id: 'air', label: 'Trên trời', emoji: '✈️', items: VEHICLES_AIR },
      { id: 'water', label: 'Dưới nước', emoji: '🚢', items: VEHICLES_WATER },
    ],
  },
  { id: 'nature', title: '🌳 Thiên nhiên', subtitle: 'Cây cối, bầu trời và mọi thứ ngoài kia', groups: [{ id: 'all', label: 'Thiên nhiên', emoji: '🌳', items: NATURE_ITEMS }] },
  {
    id: 'weather',
    title: '🌦️ Thời tiết và các mùa',
    subtitle: 'Nắng, mưa và bốn mùa',
    groups: [
      { id: 'weather', label: 'Thời tiết', emoji: '🌦️', items: WEATHER_ITEMS },
      { id: 'seasons', label: 'Các mùa', emoji: '🍂', items: SEASONS_ITEMS },
    ],
  },
  { id: 'body', title: '🧍 Cơ thể em', subtitle: 'Các bộ phận trên cơ thể', groups: [{ id: 'all', label: 'Cơ thể em', emoji: '🧍', items: BODY_ITEMS }] },
  { id: 'jobs', title: '👨‍🚒 Nghề nghiệp', subtitle: 'Những người giúp đỡ chúng ta', groups: [{ id: 'all', label: 'Nghề nghiệp', emoji: '👨‍🚒', items: JOBS_ITEMS }] },
  {
    id: 'food',
    title: '🍎 Thức ăn',
    subtitle: 'Hoa quả và rau củ',
    groups: [
      { id: 'fruits', label: 'Hoa quả', emoji: '🍎', items: FOOD_FRUITS },
      { id: 'veggies', label: 'Rau củ', emoji: '🥕', items: FOOD_VEGGIES },
    ],
  },
  { id: 'vietnam', title: '🇻🇳 Việt Nam', subtitle: 'Lá cờ, lễ hội và những nơi đẹp', groups: [{ id: 'all', label: 'Việt Nam', emoji: '🇻🇳', items: VIETNAM_ITEMS }] },
  { id: 'india', title: '🇮🇳 Ấn Độ', subtitle: 'Lá cờ và lễ hội', groups: [{ id: 'all', label: 'Ấn Độ', emoji: '🇮🇳', items: INDIA_ITEMS }] },
  { id: 'world', title: '🌎 Thế giới', subtitle: 'Các nước và lá cờ', groups: [{ id: 'all', label: 'Thế giới', emoji: '🌎', items: WORLD_ITEMS }] },
  { id: 'space', title: '🚀 Vũ trụ', subtitle: 'Mặt trời, mặt trăng, các hành tinh và vì sao', groups: [{ id: 'all', label: 'Vũ trụ', emoji: '🚀', items: SPACE_ITEMS }] },
  { id: 'science', title: '🔬 Khoa học vui', subtitle: 'Ngày và đêm, nóng và lạnh…', groups: [{ id: 'all', label: 'Khoa học', emoji: '🔬', items: SCIENCE_ITEMS }] },
];

export const EXPLORE_CATEGORIES: ExploreCategoryDef[] = ALL_CATEGORIES.filter(
  (c) => c.id !== 'india' || FEATURES.legacyHindi
);

/** Exported so the Game Center's animal-themed games can reuse these exact assets instead of a separate pool. */
export const ANIMAL_EMOJI_POOL: string[] = [...ANIMALS_FARM, ...ANIMALS_WILD, ...ANIMALS_PETS].map((a) => a.emoji);
