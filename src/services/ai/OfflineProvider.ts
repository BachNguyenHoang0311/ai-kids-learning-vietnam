import type { AIInsight, LearningSnapshot, Subject } from '../../types';
import type { AIProvider } from './AIProvider';

const SUBJECT_LABEL: Record<Subject, string> = {
  vietnamese: 'Tiếng Việt',
  english: 'Tiếng Anh',
  hindi: 'Tiếng Hindi',
  maths: 'Toán',
  logic: 'trò chơi tư duy',
  writing: 'luyện viết',
  art: 'vẽ',
  music: 'âm nhạc',
  games: 'trò chơi',
  explore: 'khám phá',
};

const ACTIVITY_SUGGESTIONS: Record<Subject, string[]> = {
  vietnamese: ['Cùng con đọc lại bảng chữ cái tiếng Việt.', 'Thử trò "Tìm chữ cái" trong môn Tiếng Việt.'],
  english: ['Cùng con xem lại thẻ chữ cái tiếng Anh.', 'Đọc to một từ tiếng Anh mới cùng con.'],
  hindi: ['Ôn lại vài thẻ chữ cái Hindi.'],
  maths: ['Thử trò chơi đếm số.', 'Cùng con đếm đồ vật trong phòng.'],
  logic: ['Thử một lượt "Giống hay khác".', 'Chơi một trò phân loại ngắn.'],
  writing: ['Cùng con tô một chữ cái mới.', 'Luyện các nét cơ bản cùng con.'],
  art: ['Thử tô màu một bức tranh mới.', 'Vẽ lại một thứ con thấy hôm nay.'],
  music: ['Thử một nhạc cụ mới trong Phòng âm nhạc.', 'Cùng con vỗ tay theo nhịp.'],
  games: ['Thử một trò mới trong Khu trò chơi.', 'Chơi một lượt lật thẻ trí nhớ.'],
  explore: ['Cùng con khám phá một chủ đề mới.', 'Xem lại con vật con yêu thích.'],
};

function insight(text: string): AIInsight {
  return { id: `offline-${Date.now()}`, offline: true, text };
}

/**
 * Default provider: deterministic, rule-based and fully offline. No network, no API key, no
 * cost. Used whenever cloud AI is disabled (the default) and as a silent fallback on any error.
 */
export class OfflineProvider implements AIProvider {
  async generateParentInsight(snapshot: LearningSnapshot): Promise<AIInsight> {
    if (snapshot.activeDays === 0) {
      return insight('Tuần này bé chưa học buổi nào. Mọi thứ đã sẵn sàng khi bé muốn bắt đầu!');
    }
    const favorite = snapshot.favoriteSubject ? SUBJECT_LABEL[snapshot.favoriteSubject] : null;
    return insight(
      favorite
        ? `Tuần này bé học ${snapshot.activeDays} ngày và thích nhất là ${favorite}.`
        : `Tuần này bé học ${snapshot.activeDays} ngày, thử nhiều hoạt động khác nhau.`
    );
  }

  async suggestActivity(snapshot: LearningSnapshot): Promise<AIInsight> {
    const subject = snapshot.favoriteSubject ?? 'maths';
    const options = ACTIVITY_SUGGESTIONS[subject];
    return insight(options[Math.floor(Math.random() * options.length)]);
  }

  async answerParentQuestion(question: string, snapshot: LearningSnapshot): Promise<AIInsight> {
    const lower = question.toLowerCase();
    if (/thích|favorite|favourite|enjoy/.test(lower)) {
      const favorite = snapshot.favoriteSubject ? SUBJECT_LABEL[snapshot.favoriteSubject] : 'nhiều hoạt động';
      return insight(`Tuần này bé có vẻ thích ${favorite} nhất.`);
    }
    if (/sao|thưởng|star|reward/.test(lower)) {
      return insight(`Tuần này bé nhận được ${snapshot.starsThisWeek} ngôi sao.`);
    }
    return insight(`Tuần này bé học ${snapshot.activeDays} ngày và nhận ${snapshot.starsThisWeek} ngôi sao.`);
  }
}
