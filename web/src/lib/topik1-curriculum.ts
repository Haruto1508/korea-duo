export interface SeedLine {
  speaker: string;
  korean_text: string;
  romanization: string;
  vietnamese_text: string;
}

export interface SeedDialogue {
  title: string;
  context: string;
  lines: SeedLine[];
}

export interface SeedGrammar {
  pattern: string;
  meaning_vi: string;
  explanation: string;
  example_kr: string;
  example_vi: string;
}

export interface SeedVocab {
  word_kr: string;
  meaning_vi: string;
  romanization: string;
  example_kr: string;
  example_vi: string;
}

export interface CurriculumLesson {
  order: number;
  title: string;
  description: string;
  icon: string;
  color: "green" | "blue" | "purple" | "orange";
  level: string;
  dialogues: SeedDialogue[];
  grammars: SeedGrammar[];
  vocabularies: SeedVocab[];
}

export const TOPIK1_SOCAP1_LESSONS: CurriculumLesson[] = [
  {
    order: 1,
    title: "Bài 01: 소개 (Giới thiệu)",
    description: "Chào hỏi, tự giới thiệu tên, quốc gia và nghề nghiệp.",
    icon: "👋",
    color: "green",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Chào hỏi & Giới thiệu quốc tịch",
        context: "Hai sinh viên mới gặp nhau giới thiệu tên và quốc tịch.",
        lines: [
          { speaker: "Minjun", korean_text: "안녕하세요? 저는 민준입니다.", romanization: "Annyeonghaseyo? Jeoneun Minjun-imnida.", vietnamese_text: "Xin chào? Tôi là Minjun." },
          { speaker: "Lan", korean_text: "안녕하세요? 저는 란입니다. 베트남 사람입니다.", romanization: "Annyeonghaseyo? Jeoneun Ran-imnida. Beteunam saram-imnida.", vietnamese_text: "Xin chào? Tôi là Lan. Tôi là người Việt Nam." },
          { speaker: "Minjun", korean_text: "반갑습니다, 란 씨. 학생입니까?", romanization: "Bangapseumnida, Ran-ssi. Haksaeng-imnikka?", vietnamese_text: "Rất vui được gặp bạn, Lan. Bạn là học sinh phải không?" },
          { speaker: "Lan", korean_text: "네, 저는 한국어 학생입니다.", romanization: "Ne, jeoneun hangugeo haksaeng-imnida.", vietnamese_text: "Vâng, tôi là học viên tiếng Hàn." },
        ],
      },
      {
        title: "Hỏi thăm nghề nghiệp",
        context: "Hỏi thăm nghề nghiệp trong lần đầu gặp mặt.",
        lines: [
          { speaker: "A", korean_text: "실례지만, 직업이 무엇입니까?", romanization: "Sillyejiman, jigeobi mueosimnikka?", vietnamese_text: "Xin lỗi, nghề nghiệp của anh/chị là gì ạ?" },
          { speaker: "B", korean_text: "저는 회사원입니다. 그쪽은요?", romanization: "Jeoneun hoesawon-imnida. Geujjogeunyo?", vietnamese_text: "Tôi là nhân viên công ty. Còn anh/chị?" },
          { speaker: "A", korean_text: "저는 한국어 선생님입니다.", romanization: "Jeoneun hangugeo seonsaengnim-imnida.", vietnamese_text: "Tôi là giáo viên tiếng Hàn." },
        ],
      },
    ],
    grammars: [
      { pattern: "N + 입니다 / 입니까?", meaning_vi: "Là... / Có phải là... không?", explanation: "Đuôi câu trần thuật và nghi vấn trang trọng gắn sau danh từ.", example_kr: "저는 베트남 사람입니다.", example_vi: "Tôi là người Việt Nam." },
      { pattern: "N + 은 / 는", meaning_vi: "Trợ từ chủ đề (thì, là)", explanation: "Danh từ có patchim dùng 은, không patchim dùng 는.", example_kr: "민준 씨는 의사입니다.", example_vi: "Anh Minjun là bác sĩ." },
    ],
    vocabularies: [
      { word_kr: "한국", meaning_vi: "Hàn Quốc", romanization: "hanguk", example_kr: "저는 한국 사람입니다.", example_vi: "Tôi là người Hàn Quốc." },
      { word_kr: "베트남", meaning_vi: "Việt Nam", romanization: "beteunam", example_kr: "베트남에서 왔습니다.", example_vi: "Tôi đến từ Việt Nam." },
      { word_kr: "학생", meaning_vi: "Học sinh / Sinh viên", romanization: "haksaeng", example_kr: "저는 대학생입니다.", example_vi: "Tôi là sinh viên đại học." },
      { word_kr: "회사원", meaning_vi: "Nhân viên công ty", romanization: "hoesawon", example_kr: "형은 회사원입니다.", example_vi: "Anh trai là nhân viên công ty." },
      { word_kr: "선생님", meaning_vi: "Giáo viên", romanization: "seonsaengnim", example_kr: "김 선생님이십니다.", example_vi: "Đây là thầy/cô Kim." },
      { word_kr: "의사", meaning_vi: "Bác sĩ", romanization: "uisa", example_kr: "언니는 의사입니다.", example_vi: "Chị gái là bác sĩ." },
    ],
  },
  {
    order: 2,
    title: "Bài 02: 학교 (Trường học)",
    description: "Nói về tên đồ vật trong lớp học và giới thiệu địa điểm trường học.",
    icon: "🏫",
    color: "blue",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Hỏi tên đồ vật trong phòng học",
        context: "Hai bạn học hỏi nhau về đồ vật trên bàn.",
        lines: [
          { speaker: "A", korean_text: "이것이 무엇입니까?", romanization: "Igeosi mueosimnikka?", vietnamese_text: "Cái này là cái gì vậy?" },
          { speaker: "B", korean_text: "그것은 한국어 책입니다.", romanization: "Geugeoseun hangugeo chaegimnida.", vietnamese_text: "Cái đó là sách tiếng Hàn." },
          { speaker: "A", korean_text: "저것은 사전입니까?", romanization: "Jeogeoseun sajeon-imnikka?", vietnamese_text: "Cái kia là từ điển phải không?" },
          { speaker: "B", korean_text: "아니요, 사전이 아닙니다. 공책입니다.", romanization: "Aniyo, sajeoni animnida. Gongchaegimnida.", vietnamese_text: "Không, không phải từ điển. Là quyển vở." },
        ],
      },
      {
        title: "Hỏi vị trí phòng học và thư viện",
        context: "Tìm đường đến thư viện trong khuôn viên trường.",
        lines: [
          { speaker: "A", korean_text: "여기가 교실입니까?", romanization: "Yeogiga gyosil-imnikka?", vietnamese_text: "Đây là phòng học phải không?" },
          { speaker: "B", korean_text: "네, 교실입니다. 도서관은 저기에 있습니다.", romanization: "Ne, gyosil-imnida. Doseogwaneun jeogie itseumnida.", vietnamese_text: "Vâng, là phòng học. Thư viện ở đằng kia." },
        ],
      },
    ],
    grammars: [
      { pattern: "여기 / 거기 / 저기", meaning_vi: "Ở đây / Ở đó / Ở kia", explanation: "Đại từ chỉ vị trí tương ứng với khoảng cách gần người nói, gần người nghe, xa cả hai.", example_kr: "여기는 도서관입니다.", example_vi: "Đây là thư viện." },
      { pattern: "이것 / 그것 / 저것", meaning_vi: "Cái này / Cái đó / Cái kia", explanation: "Đại từ chỉ đồ vật.", example_kr: "이것은 지우개입니다.", example_vi: "Cái này là cục tẩy." },
      { pattern: "N + 에 있습니다 / 없습니다", meaning_vi: "Có / Không có ở (địa điểm)", explanation: "Diễn tả sự tồn tại của người hoặc vật tại một nơi chốn.", example_kr: "교실에 컴퓨터가 있습니다.", example_vi: "Trong phòng học có máy tính." },
      { pattern: "N + 이/가 아닙니다", meaning_vi: "Không phải là (danh từ)", explanation: "Câu phủ định của 입니다. Có patchim dùng 이, không patchim dùng 가.", example_kr: "이것은 책상이 아닙니다.", example_vi: "Cái này không phải là cái bàn." },
    ],
    vocabularies: [
      { word_kr: "학교", meaning_vi: "Trường học", romanization: "hakgyo", example_kr: "여기는 우리 학교입니다.", example_vi: "Đây là trường học của chúng tôi." },
      { word_kr: "도서관", meaning_vi: "Thư viện", romanization: "doseogwan", example_kr: "도서관이 큽니다.", example_vi: "Thư viện rất lớn." },
      { word_kr: "교실", meaning_vi: "Phòng học", romanization: "gyosil", example_kr: "교실에 학생이 있습니다.", example_vi: "Trong phòng học có học sinh." },
      { word_kr: "책상", meaning_vi: "Bàn học", romanization: "chaeksang", example_kr: "책상 위에 책이 있습니다.", example_vi: "Trên bàn có quyển sách." },
      { word_kr: "의자", meaning_vi: "Cái ghế", romanization: "uija", example_kr: "의자가 많습니다.", example_vi: "Có nhiều ghế." },
      { word_kr: "공책", meaning_vi: "Quyển vở", romanization: "gongchaek", example_kr: "공책이 가방에 있습니다.", example_vi: "Vở ở trong cặp." },
      { word_kr: "사전", meaning_vi: "Từ điển", romanization: "sajeon", example_kr: "한국어 사전을 봅니다.", example_vi: "Tôi xem từ điển tiếng Hàn." },
    ],
  },
  {
    order: 3,
    title: "Bài 03: 일상생활 (Sinh hoạt hàng ngày)",
    description: "Nói về các hoạt động sinh hoạt hàng ngày và nơi diễn ra hành động.",
    icon: "☀️",
    color: "purple",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Hỏi về hoạt động hàng ngày",
        context: "Hai người bạn hỏi nhau đang làm gì và học ở đâu.",
        lines: [
          { speaker: "A", korean_text: "지금 무엇을 합니까?", romanization: "Jigeum mueoseul hamnikka?", vietnamese_text: "Bây giờ bạn đang làm gì vậy?" },
          { speaker: "B", korean_text: "도서관에서 한국어를 공부합니다.", romanization: "Doseogwaneseo hangugeoreul gongbuhamnida.", vietnamese_text: "Tôi đang học tiếng Hàn ở thư viện." },
          { speaker: "A", korean_text: "오늘 친구를 만납니까?", romanization: "Oneul chingureul mannamnikka?", vietnamese_text: "Hôm nay bạn có gặp bạn bè không?" },
          { speaker: "B", korean_text: "네, 커피숍에서 친구를 만납니다.", romanization: "Ne, keopisyobeseo chingureul mannamnida.", vietnamese_text: "Có, tôi gặp bạn ở quán cà phê." },
        ],
      },
    ],
    grammars: [
      { pattern: "V/A + ㅂ니다 / 습니다", meaning_vi: "Đuôi câu trần thuật trang trọng", explanation: "Gốc không có patchim gắn -ㅂ니다, có patchim gắn -습니다.", example_kr: "매일 운동합니다.", example_vi: "Mỗi ngày tôi tập thể dục." },
      { pattern: "N + 을 / 를", meaning_vi: "Trợ từ tân ngữ", explanation: "Đứng sau danh từ làm tân ngữ. Có patchim dùng 을, không patchim dùng 를.", example_kr: "음악을 듣습니다.", example_vi: "Tôi nghe nhạc." },
      { pattern: "N + 에서 (địa điểm)", meaning_vi: "Ở / Tại (nơi diễn ra hành động)", explanation: "Chỉ địa điểm xảy ra một hành động cụ thể.", example_kr: "식당에서 밥을 먹습니다.", example_vi: "Tôi ăn cơm ở nhà hàng." },
    ],
    vocabularies: [
      { word_kr: "공부하다", meaning_vi: "Học", romanization: "gongbuhada", example_kr: "집에서 공부합니다.", example_vi: "Tôi học ở nhà." },
      { word_kr: "일하다", meaning_vi: "Làm việc", romanization: "ilhada", example_kr: "회사에서 일합니다.", example_vi: "Tôi làm việc ở công ty." },
      { word_kr: "운동하다", meaning_vi: "Tập thể dục", romanization: "undonghada", example_kr: "공원에서 운동합니다.", example_vi: "Tôi tập thể dục ở công viên." },
      { word_kr: "자다", meaning_vi: "Ngủ", romanization: "jada", example_kr: "밤에 잡니다.", example_vi: "Tôi ngủ vào ban đêm." },
      { word_kr: "읽다", meaning_vi: "Đọc", romanization: "ikda", example_kr: "신문을 읽습니다.", example_vi: "Tôi đọc báo." },
      { word_kr: "만나다", meaning_vi: "Gặp gỡ", romanization: "mannada", example_kr: "친구를 만납니다.", example_vi: "Tôi gặp bạn." },
    ],
  },
  {
    order: 4,
    title: "Bài 04: 날짜와 요일 (Ngày và thứ)",
    description: "Hỏi và nói về ngày, tháng, thứ trong tuần bằng số Hán Hàn.",
    icon: "📅",
    color: "orange",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Hỏi ngày tháng và lịch hẹn",
        context: "Hỏi ngày hôm nay và ngày thi tiếng Hàn.",
        lines: [
          { speaker: "A", korean_text: "오늘이 몇 월 며칠입니까?", romanization: "Oneuri myeot wol myeochir-imnikka?", vietnamese_text: "Hôm nay là ngày mấy tháng mấy vậy?" },
          { speaker: "B", korean_text: "십월 구일입니다. 목요일입니다.", romanization: "Siwol guil-imnida. Mogyoil-imnida.", vietnamese_text: "Là ngày 9 tháng 10. Thứ Năm." },
          { speaker: "A", korean_text: "한국어 시험이 언제입니까?", romanization: "Hangugeo siheomi eonje-imnikka?", vietnamese_text: "Kỳ thi tiếng Hàn là khi nào vậy?" },
          { speaker: "B", korean_text: "토요일에 시험이 있습니다.", romanization: "Toyoire siheomi itseumnida.", vietnamese_text: "Thứ Bảy có bài thi." },
        ],
      },
    ],
    grammars: [
      { pattern: "Số từ Hán Hàn (일, 이, 삼...)", meaning_vi: "Đếm ngày, tháng, năm, số tiền", explanation: "Dùng cho 년 (năm), 월 (tháng), 일 (ngày), 분 (phút), 원 (won).", example_kr: "오월 오일입니다.", example_vi: "Là ngày 5 tháng 5." },
      { pattern: "N + 와 / 과", meaning_vi: "Và / Cùng với", explanation: "Nối hai danh từ. Không patchim dùng 와, có patchim dùng 과.", example_kr: "월요일과 수요일에 수업이 있습니다.", example_vi: "Thứ Hai và thứ Tư có tiết học." },
      { pattern: "N + 에 (thời gian)", meaning_vi: "Vào (thời gian)", explanation: "Gắn sau danh từ chỉ thời gian (trừ 오늘, 내일, 어제, 지금).", example_kr: "주말에 여행을 갑니다.", example_vi: "Vào cuối tuần tôi đi du lịch." },
    ],
    vocabularies: [
      { word_kr: "월요일", meaning_vi: "Thứ Hai", romanization: "woryoil", example_kr: "월요일에 학교에 갑니다.", example_vi: "Thứ Hai tôi đi học." },
      { word_kr: "화요일", meaning_vi: "Thứ Ba", romanization: "hwayoil", example_kr: "화요일은 바쁩니다.", example_vi: "Thứ Ba thì bận." },
      { word_kr: "수요일", meaning_vi: "Thứ Tư", romanization: "suyoil", example_kr: "수요일에 만나요.", example_vi: "Thứ Tư gặp nhé." },
      { word_kr: "목요일", meaning_vi: "Thứ Năm", romanization: "mogyoil", example_kr: "목요일에 회의가 있습니다.", example_vi: "Thứ Năm có cuộc họp." },
      { word_kr: "금요일", meaning_vi: "Thứ Sáu", romanization: "geumyoil", example_kr: "금요일이 좋습니다.", example_vi: "Thứ Sáu thật tuyệt." },
      { word_kr: "토요일 / 일요일", meaning_vi: "Thứ Bảy / Chủ Nhật", romanization: "toyoil / iryoil", example_kr: "일요일에 쉽니다.", example_vi: "Chủ Nhật tôi nghỉ ngơi." },
    ],
  },
  {
    order: 5,
    title: "Bài 05: 하루 일과 (Công việc trong ngày)",
    description: "Nói về giờ giấc và thời gian biểu các hoạt động trong ngày.",
    icon: "⏰",
    color: "green",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Hỏi giờ và lịch sinh hoạt",
        context: "Hỏi mấy giờ thức dậy và mấy giờ đi học.",
        lines: [
          { speaker: "A", korean_text: "지금 몇 시예요?", romanization: "Jigeum myeot siyeyo?", vietnamese_text: "Bây giờ là mấy giờ rồi?" },
          { speaker: "B", korean_text: "오전 아홉 시 십 분이에요.", romanization: "Ojeon ahop si sip bunieyo.", vietnamese_text: "Là 9 giờ 10 phút sáng." },
          { speaker: "A", korean_text: "아침에 몇 시에 일어나요?", romanization: "Achime myeot sie ireonayo?", vietnamese_text: "Buổi sáng bạn thức dậy lúc mấy giờ?" },
          { speaker: "B", korean_text: "여섯 시 반에 일어나요. 그리고 여덟 시에 학교에 가요.", romanization: "Yeoseot si bane ireonayo. Geurigo yeodeol sie hakgyoe gayo.", vietnamese_text: "Tôi dậy lúc 6 giờ rưỡi. Rồi 8 giờ đi học." },
        ],
      },
    ],
    grammars: [
      { pattern: "Số thuần Hàn (하나, 둘, 셋...)", meaning_vi: "Đếm giờ (시), tuổi, số lượng", explanation: "하나→한, 둘→두, 셋→세, 넷→네 khi đứng trước danh từ đơn vị.", example_kr: "지금 두 시예요.", example_vi: "Bây giờ là 2 giờ." },
      { pattern: "V/A + 아요 / 어요", meaning_vi: "Đuôi câu hiện tại thân mật", explanation: "Gốc có nguyên âm ㅏ/ㅗ dùng 아요; còn lại 어요; 하다 → 해요.", example_kr: "아침에 커피를 마셔요.", example_vi: "Buổi sáng tôi uống cà phê." },
      { pattern: "N + 에 가다 / 오다", meaning_vi: "Đi đến / Đến (địa điểm)", explanation: "Chỉ hướng di chuyển.", example_kr: "오후에 회사에 가요.", example_vi: "Buổi chiều tôi đến công ty." },
      { pattern: "안 + V/A", meaning_vi: "Không (phủ định)", explanation: "Đặt trước động từ/tính từ để phủ định.", example_kr: "오늘은 운동을 안 해요.", example_vi: "Hôm nay tôi không tập thể dục." },
    ],
    vocabularies: [
      { word_kr: "일어나다", meaning_vi: "Thức dậy", romanization: "ireonada", example_kr: "일곱 시에 일어나요.", example_vi: "Tôi dậy lúc 7 giờ." },
      { word_kr: "오전 / 오후", meaning_vi: "Buổi sáng / Buổi chiều", romanization: "ojeon / ohu", example_kr: "오후에 수업이 있어요.", example_vi: "Buổi chiều có tiết học." },
      { word_kr: "아침 / 점심 / 저녁", meaning_vi: "Sáng / Trưa / Tối", romanization: "achim / jeomsim / jeonyeok", example_kr: "점심을 먹어요.", example_vi: "Tôi ăn trưa." },
      { word_kr: "자다", meaning_vi: "Đi ngủ", romanization: "jada", example_kr: "열한 시에 자요.", example_vi: "Tôi ngủ lúc 11 giờ." },
      { word_kr: "쉬다", meaning_vi: "Nghỉ ngơi", romanization: "swida", example_kr: "집에서 쉬어요.", example_vi: "Tôi nghỉ ngơi ở nhà." },
    ],
  },
  {
    order: 6,
    title: "Bài 06: 주말 (Cuối tuần)",
    description: "Kể về việc đã làm vào cuối tuần (thì quá khứ) và rủ bạn cùng làm gì.",
    icon: "🎉",
    color: "blue",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Kể chuyện cuối tuần vừa qua",
        context: "Hai người bạn hỏi thăm cuối tuần vừa rồi đã làm gì.",
        lines: [
          { speaker: "A", korean_text: "주말에 뭐 했어요?", romanization: "Jumare mwo haesseoyo?", vietnamese_text: "Cuối tuần bạn đã làm gì?" },
          { speaker: "B", korean_text: "친구하고 같이 영화를 봤어요. 아주 재미있었어요.", romanization: "Chinguhago gachi yeonghwareul bwasseoyo. Aju jaemiisseosseoyo.", vietnamese_text: "Tôi đã đi xem phim cùng bạn. Rất thú vị." },
          { speaker: "A", korean_text: "이번 주말에 같이 등산합시다!", romanization: "Ibeon jumare gachi deungsanhapsida!", vietnamese_text: "Cuối tuần này chúng ta cùng đi leo núi nhé!" },
          { speaker: "B", korean_text: "좋아요! 같이 갑시다.", romanization: "Joayo! Gachi gapsida.", vietnamese_text: "Được đấy! Cùng đi nào." },
        ],
      },
    ],
    grammars: [
      { pattern: "V/A + 았/었-", meaning_vi: "Thì quá khứ (đã...)", explanation: "Gốc có ㅏ/ㅗ dùng 았어요, còn lại 었어요, 하다 → 했어요.", example_kr: "어제 친구를 만났어요.", example_vi: "Hôm qua tôi đã gặp bạn." },
      { pattern: "N + 하고", meaning_vi: "Và / Cùng với (văn nói)", explanation: "Dùng nhiều trong giao tiếp thay cho 와/과.", example_kr: "동생하고 쇼핑했어요.", example_vi: "Tôi đã đi mua sắm với em." },
      { pattern: "V + (으)ㅂ시다", meaning_vi: "Chúng ta hãy... nhé", explanation: "Đuôi câu rủ rê, đề nghị cùng làm.", example_kr: "같이 점심을 먹읍시다.", example_vi: "Chúng ta cùng ăn trưa nhé." },
    ],
    vocabularies: [
      { word_kr: "주말", meaning_vi: "Cuối tuần", romanization: "jumal", example_kr: "주말 잘 보냈어요?", example_vi: "Cuối tuần bạn trải qua vui chứ?" },
      { word_kr: "등산하다", meaning_vi: "Leo núi", romanization: "deungsanhada", example_kr: "토요일에 등산했어요.", example_vi: "Thứ Bảy tôi đã đi leo núi." },
      { word_kr: "영화를 보다", meaning_vi: "Xem phim", romanization: "yeonghwareul boda", example_kr: "극장에서 영화를 봤어요.", example_vi: "Tôi đã xem phim ở rạp." },
      { word_kr: "쇼핑하다", meaning_vi: "Mua sắm", romanization: "syopinghada", example_kr: "백화점에서 쇼핑했어요.", example_vi: "Tôi đã mua sắm ở trung tâm thương mại." },
      { word_kr: "재미있다", meaning_vi: "Thú vị / Vui", romanization: "jaemiitda", example_kr: "한국어 수업이 재미있어요.", example_vi: "Giờ học tiếng Hàn rất thú vị." },
    ],
  },
  {
    order: 7,
    title: "Bài 07: 물건 사기 (1) (Mua sắm 1)",
    description: "Hỏi giá tiền, sử dụng đơn vị đếm và nói điều mình muốn mua.",
    icon: "🛍️",
    color: "purple",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Mua trái cây và hỏi giá",
        context: "Khách hàng mua táo và cam tại cửa hàng trái cây.",
        lines: [
          { speaker: "Khách", korean_text: "사과 한 개에 얼마예요?", romanization: "Sagwa han gaee eolmayeyo?", vietnamese_text: "Một quả táo bao nhiêu tiền ạ?" },
          { speaker: "Chủ quán", korean_text: "한 개에 이천 원이에요. 몇 개 드릴까요?", romanization: "Han gaee icheon wonieyo. Myeot gae deurilkkayo?", vietnamese_text: "Một quả 2.000 won ạ. Quý khách lấy mấy quả?" },
          { speaker: "Khách", korean_text: "사과 세 개하고 오렌지 두 개 주세요.", romanization: "Sagwa se gaehago orenji du gae juseyo.", vietnamese_text: "Cho tôi 3 quả táo và 2 quả cam ạ." },
          { speaker: "Chủ quán", korean_text: "모두 만 원입니다.", romanization: "Modu man wonimnida.", vietnamese_text: "Tổng cộng là 10.000 won ạ." },
        ],
      },
    ],
    grammars: [
      { pattern: "V + 고 싶다", meaning_vi: "Muốn làm gì", explanation: "Diễn tả mong muốn của bản thân (hoặc hỏi mong muốn người đối diện).", example_kr: "새 구두를 사고 싶어요.", example_vi: "Tôi muốn mua đôi giày mới." },
      { pattern: "N + 은/는 (đối chiếu)", meaning_vi: "Còn... thì...", explanation: "Dùng để so sánh, đối chiếu giữa hai đối tượng.", example_kr: "사과는 싸요. 오렌지는 비싸요.", example_vi: "Táo thì rẻ. Còn cam thì đắt." },
      { pattern: "Danh từ chỉ đơn vị (개, 명, 권, 병, 잔)", meaning_vi: "Cái, người, quyển, chai, ly", explanation: "Đi kèm số thuần Hàn để đếm đồ vật, người.", example_kr: "책 두 권을 샀어요.", example_vi: "Tôi đã mua 2 quyển sách." },
    ],
    vocabularies: [
      { word_kr: "얼마", meaning_vi: "Bao nhiêu (tiền)", romanization: "eolma", example_kr: "이 가방은 얼마예요?", example_vi: "Cái túi này bao nhiêu tiền?" },
      { word_kr: "사과", meaning_vi: "Quả táo", romanization: "sagwa", example_kr: "사과가 맛있어요.", example_vi: "Táo ngon." },
      { word_kr: "싸다 / 비싸다", meaning_vi: "Rẻ / Đắt", romanization: "ssada / bissada", example_kr: "값이 아주 싸요.", example_vi: "Giá rất rẻ." },
      { word_kr: "깎아 주다", meaning_vi: "Giảm giá cho", romanization: "kkakka juda", example_kr: "조금 깎아 주세요.", example_vi: "Bớt giá một chút cho tôi nhé." },
      { word_kr: "사다", meaning_vi: "Mua", romanization: "sada", example_kr: "시장에서 과일을 샀어요.", example_vi: "Tôi đã mua trái cây ở chợ." },
    ],
  },
  {
    order: 8,
    title: "Bài 08: 음식 (Thức ăn)",
    description: "Gọi món tại quán ăn Hàn Quốc, nói ý định và miêu tả hương vị món ăn.",
    icon: "🍜",
    color: "orange",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Gọi món ở quán ăn Hàn Quốc",
        context: "Hai người bạn vào quán ăn và gọi bibimbap, bulgogi.",
        lines: [
          { speaker: "Nhân viên", korean_text: "어서 오세요. 뭐 드시겠어요?", romanization: "Eoseo oseyo. Mwo deusigesseoyo?", vietnamese_text: "Xin mời vào. Quý khách muốn dùng món gì ạ?" },
          { speaker: "A", korean_text: "저는 비빔밥을 먹겠어요. 란 씨는요?", romanization: "Jeoneun bibimbabeul meokgesseoyo. Ran-ssineunyo?", vietnamese_text: "Tôi sẽ ăn cơm trộn. Còn Lan thì sao?" },
          { speaker: "Lan", korean_text: "저는 김치찌개를 먹겠어요. 그런데 맵지 않아요?", romanization: "Jeoneun gimchijjigaereul meokgesseoyo. Geureonde maepji anayo?", vietnamese_text: "Tôi sẽ ăn canh kim chi. Nhưng có cay không ạ?" },
          { speaker: "Nhân viên", korean_text: "조금 매워요. 물 좀 드세요.", romanization: "Jogeum maewoyo. Mul jom deuseyo.", vietnamese_text: "Hơi cay một chút ạ. Mời dùng thêm nước." },
        ],
      },
    ],
    grammars: [
      { pattern: "-겠- (ý định)", meaning_vi: "Sẽ (ý định của người nói)", explanation: "Biểu thị ý định tại thời điểm nói (hoặc hỏi lịch sự).", example_kr: "불고기를 시키겠어요.", example_vi: "Tôi sẽ gọi món thịt bò nướng." },
      { pattern: "V/A + 지 않다", meaning_vi: "Không (phủ định dài)", explanation: "Gắn sau thân động từ/tính từ, tương đương với 안.", example_kr: "음식이 짜지 않아요.", example_vi: "Món ăn không mặn." },
      { pattern: "V + (으)세요", meaning_vi: "Hãy / Xin mời (lịch sự)", explanation: "Có patchim dùng -으세요, không patchim dùng -세요.", example_kr: "여기에 앉으세요.", example_vi: "Xin mời ngồi ở đây." },
    ],
    vocabularies: [
      { word_kr: "비빔밥", meaning_vi: "Cơm trộn", romanization: "bibimbap", example_kr: "비빔밥이 맛있어요.", example_vi: "Cơm trộn rất ngon." },
      { word_kr: "불고기", meaning_vi: "Thịt bò nướng Bulgogi", romanization: "bulgogi", example_kr: "불고기를 좋아해요.", example_vi: "Tôi thích món Bulgogi." },
      { word_kr: "김치찌개", meaning_vi: "Canh kim chi", romanization: "gimchijjigae", example_kr: "김치찌개가 매워요.", example_vi: "Canh kim chi cay." },
      { word_kr: "맵다 / 달다 / 짜다", meaning_vi: "Cay / Ngọt / Mặn", romanization: "maepda / dalda / jjada", example_kr: "매운 음식을 잘 먹어요.", example_vi: "Tôi ăn đồ cay giỏi." },
      { word_kr: "메뉴", meaning_vi: "Thực đơn", romanization: "menyu", example_kr: "메뉴판 좀 주세요.", example_vi: "Cho tôi xem thực đơn ạ." },
    ],
  },
  {
    order: 9,
    title: "Bài 09: 집 (Nhà cửa)",
    description: "Mời khách đến nhà, hỏi thăm vị trí đồ vật và chỉ đường cơ bản.",
    icon: "🏠",
    color: "green",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Mời bạn đến nhà chơi",
        context: "Mời bạn đến nhà và chỉ đường từ ga tàu điện.",
        lines: [
          { speaker: "A", korean_text: "이번 주 토요일에 우리 집에 올래요?", romanization: "Ibeon ju toyoire uri jibe ollaeyo?", vietnamese_text: "Thứ Bảy tuần này bạn đến nhà mình chơi nhé?" },
          { speaker: "B", korean_text: "좋아요! 집이 어디에 있어요?", romanization: "Joayo! Jibi eodie isseoyo?", vietnamese_text: "Tuyệt quá! Nhà bạn ở đâu vậy?" },
          { speaker: "A", korean_text: "지하철역에서 오른쪽으로 가세요. 편의점 옆에 있어요.", romanization: "Jihacheoryeogeseo oreunjjogeuro gaseyo. Pyeonuijeom yeope isseoyo.", vietnamese_text: "Từ ga tàu điện rẽ sang bên phải. Nhà ở cạnh cửa hàng tiện lợi." },
        ],
      },
    ],
    grammars: [
      { pattern: "N + (으)로 (phương hướng)", meaning_vi: "Về phía / Sang hướng", explanation: "Có patchim (trừ ㄹ) dùng 으로, không patchim hoặc ㄹ dùng 로.", example_kr: "앞으로 똑바로 가세요.", example_vi: "Hãy đi thẳng về phía trước." },
      { pattern: "V + (으)ㄹ래요?", meaning_vi: "Bạn có muốn... không? / Tôi sẽ...", explanation: "Rủ rê thân mật hoặc nói ý định của bản thân.", example_kr: "저녁에 피자를 먹을래요?", example_vi: "Buổi tối bạn ăn pizza nhé?" },
      { pattern: "N + 도", meaning_vi: "Cũng", explanation: "Thay thế cho 이/가, 은/는, 을/를 để diễn tả ý bổ sung.", example_kr: "제 방에 침대도 있어요.", example_vi: "Trong phòng tôi cũng có giường." },
    ],
    vocabularies: [
      { word_kr: "거실 / 방 / 부엌", meaning_vi: "Phòng khách / Phòng / Bếp", romanization: "geosil / bang / bueok", example_kr: "거실이 넓어요.", example_vi: "Phòng khách rộng." },
      { word_kr: "위 / 아래 / 앞 / 뒤", meaning_vi: "Trên / Dưới / Trước / Sau", romanization: "wi / arae / ap / dwi", example_kr: "은행 앞에 있어요.", example_vi: "Ở phía trước ngân hàng." },
      { word_kr: "왼쪽 / 오른쪽", meaning_vi: "Bên trái / Bên phải", romanization: "oenjjok / oreunjjok", example_kr: "왼쪽으로 도세요.", example_vi: "Hãy rẽ sang bên trái." },
      { word_kr: "편의점", meaning_vi: "Cửa hàng tiện lợi", romanization: "pyeonuijeom", example_kr: "편의점에 가요.", example_vi: "Tôi đi cửa hàng tiện lợi." },
    ],
  },
  {
    order: 10,
    title: "Bài 10: 가족 (Gia đình)",
    description: "Giới thiệu các thành viên gia đình và sử dụng kính ngữ cơ bản.",
    icon: "👨‍👩‍👧‍👦",
    color: "blue",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Giới thiệu gia đình bằng kính ngữ",
        context: "Hỏi thăm số thành viên và công việc của bố mẹ.",
        lines: [
          { speaker: "A", korean_text: "가족이 모두 몇 명이에요?", romanization: "Gajogi modu myeot myeong-ieyo?", vietnamese_text: "Gia đình bạn có tất cả mấy người?" },
          { speaker: "B", korean_text: "부모님하고 여동생, 저 모두 네 명이에요.", romanization: "Bumonimhago yeodongsaeng, jeo modu ne myeong-ieyo.", vietnamese_text: "Bố mẹ, em gái và tôi tất cả 4 người." },
          { speaker: "A", korean_text: "아버지께서는 무슨 일을 하세요?", romanization: "Abeojikkeseoneun museun ireul haseyo?", vietnamese_text: "Bố bạn làm công việc gì ạ?" },
          { speaker: "B", korean_text: "아버지께서는 고등학교에서 가르치세요.", romanization: "Abeojikkeseoneun godeunghakgyoeseo gareuchiseyo.", vietnamese_text: "Bố tôi dạy học ở trường cấp 3." },
        ],
      },
    ],
    grammars: [
      { pattern: "N + 께서 / 께서는", meaning_vi: "Trợ từ chủ ngữ kính ngữ", explanation: "Thay cho 이/가, 은/는 khi chủ ngữ là người lớn tuổi, cấp trên.", example_kr: "할머니께서 집에 계세요.", example_vi: "Bà đang ở nhà." },
      { pattern: "V/A + (으)시-", meaning_vi: "Kính ngữ của động từ / tính từ", explanation: "Gắn -(으)시- vào thân động/tính từ để thể hiện sự kính trọng.", example_kr: "어머니께서 요리하세요.", example_vi: "Mẹ đang nấu ăn." },
      { pattern: "Giản lược ㄹ", meaning_vi: "Quy tắc lược bỏ ㄹ", explanation: "Thân từ kết thúc bằng ㄹ gặp ㄴ, ㅂ, ㅅ sẽ lược bỏ ㄹ (살다 → 사세요).", example_kr: "부모님은 서울에 사세요.", example_vi: "Bố mẹ tôi sống ở Seoul." },
    ],
    vocabularies: [
      { word_kr: "아버지 / 어머니", meaning_vi: "Bố / Mẹ", romanization: "abeoji / eomeoni", example_kr: "어머니께서 친절하세요.", example_vi: "Mẹ tôi rất hiền." },
      { word_kr: "할아버지 / 할머니", meaning_vi: "Ông / Bà", romanization: "harabeoji / halmeoni", example_kr: "할아버지께서 건강하세요.", example_vi: "Ông tôi rất khỏe mạnh." },
      { word_kr: "형 / 오빠 / 누나 / 언니", meaning_vi: "Anh trai / Chị gái", romanization: "hyeong / oppa / nuna / eonni", example_kr: "언니가 한 명 있어요.", example_vi: "Tôi có một chị gái." },
      { word_kr: "동생", meaning_vi: "Em", romanization: "dongsaeng", example_kr: "남동생은 중학생이에요.", example_vi: "Em trai là học sinh cấp 2." },
    ],
  },
  {
    order: 11,
    title: "Bài 11: 날씨 (Thời tiết)",
    description: "Miêu tả thời tiết bốn mùa và nói về dự định sắp tới.",
    icon: "🌤️",
    color: "purple",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Nói về thời tiết và kế hoạch cuối tuần",
        context: "Hỏi thời tiết hôm nay và dự định đi chơi.",
        lines: [
          { speaker: "A", korean_text: "오늘 날씨가 어때요?", romanization: "Oneul nalssiga eottaeyo?", vietnamese_text: "Thời tiết hôm nay thế nào?" },
          { speaker: "B", korean_text: "하늘이 맑고 아주 따뜻해요.", romanization: "Haneuri malkgo aju ttatteuthaeyo.", vietnamese_text: "Trời trong xanh và rất ấm áp." },
          { speaker: "A", korean_text: "이번 방학에 무엇을 할 거예요?", romanization: "Ibeon banghage mueoseul hal geoyeyo?", vietnamese_text: "Kỳ nghỉ này bạn sẽ làm gì?" },
          { speaker: "B", korean_text: "제주도에 여행을 갈 거예요.", romanization: "Jejudoe yeohaeng-eul gal geoyeyo.", vietnamese_text: "Tôi sẽ đi du lịch đảo Jeju." },
        ],
      },
    ],
    grammars: [
      { pattern: "V/A + 고", meaning_vi: "Và / Rồi (liệt kê, nối câu)", explanation: "Nối hai động từ, tính từ hoặc hai mệnh đề.", example_kr: "바람이 불고 추워요.", example_vi: "Gió thổi và trời lạnh." },
      { pattern: "부터 ~ 까지", meaning_vi: "Từ ~ đến (thời gian)", explanation: "Chỉ khoảng thời gian bắt đầu và kết thúc.", example_kr: "6월부터 8월까지 여름이에요.", example_vi: "Từ tháng 6 đến tháng 8 là mùa hè." },
      { pattern: "V + (으)ㄹ 거예요", meaning_vi: "Sẽ (tương lai / dự định)", explanation: "Có patchim dùng -을 거예요, không patchim dùng -ㄹ 거예요.", example_kr: "내일 비가 올 거예요.", example_vi: "Ngày mai trời sẽ mưa." },
      { pattern: "Bất quy tắc của ㅂ", meaning_vi: "ㅂ → 우/오 khi gặp nguyên âm", explanation: "춥다 → 추워요, 덥다 → 더워요, 가깝다 → 가까워요.", example_kr: "겨울에는 아주 추워요.", example_vi: "Vào mùa đông trời rất lạnh." },
    ],
    vocabularies: [
      { word_kr: "봄 / 여름 / 가을 / 겨울", meaning_vi: "Xuân / Hạ / Thu / Đông", romanization: "bom / yeoreum / gaeul / gyeoul", example_kr: "저는 가을을 좋아해요.", example_vi: "Tôi thích mùa thu." },
      { word_kr: "춥다 / 덥다", meaning_vi: "Lạnh / Nóng", romanization: "chupda / deopda", example_kr: "오늘 날씨가 너무 더워요.", example_vi: "Hôm nay trời nóng quá." },
      { word_kr: "따뜻하다 / 시원하다", meaning_vi: "Ấm áp / Mát mẻ", romanization: "ttatteuthada / siwonhada", example_kr: "가을 바람이 시원해요.", example_vi: "Gió mùa thu mát mẻ." },
      { word_kr: "비가 오다 / 눈이 오다", meaning_vi: "Trời mưa / Tuyết rơi", romanization: "biga oda / nuni oda", example_kr: "지금 비가 와요.", example_vi: "Bây giờ trời đang mưa." },
    ],
  },
  {
    order: 12,
    title: "Bài 12: 전화 (1) (Điện thoại 1)",
    description: "Các mẫu câu gọi điện thoại, nhắn tin và diễn đạt mục đích.",
    icon: "📞",
    color: "orange",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Gọi điện thoại cho bạn",
        context: "Gọi điện hỏi thăm và hẹn đi xem phim.",
        lines: [
          { speaker: "A", korean_text: "여보세요? 거기 민호 씨 댁이지요?", romanization: "Yeoboseyo? Geogi Minho-ssi daegijiyo?", vietnamese_text: "A lô? Đó là nhà anh Minho phải không ạ?" },
          { speaker: "Minho", korean_text: "네, 저 민호예요. 누구세요?", romanization: "Ne, jeo Minho-yeyo. Nuguseyo?", vietnamese_text: "Vâng, tôi là Minho đây. Ai đấy ạ?" },
          { speaker: "A", korean_text: "저 란이에요. 오늘 같이 공부하려고 전화했어요.", romanization: "Jeo Ran-ieyo. Oneul gachi gongbuharyeogo jeonhwahaesseoyo.", vietnamese_text: "Tôi là Lan đây. Tôi gọi để rủ hôm nay cùng học bài." },
          { speaker: "Minho", korean_text: "미안하지만, 오늘은 조금 바빠요.", romanization: "Mianhajiman, oneureun jogeum bappayo.", vietnamese_text: "Xin lỗi nhưng hôm nay tôi hơi bận một chút." },
        ],
      },
    ],
    grammars: [
      { pattern: "N + 에게 / 한테 / 께", meaning_vi: "Cho / Đến (đối tượng tiếp nhận)", explanation: "한테 dùng trong văn nói, 에게 dùng chung, 께 dùng kính ngữ.", example_kr: "친구한테 문자를 보냈어요.", example_vi: "Tôi đã gửi tin nhắn cho bạn." },
      { pattern: "V/A + 지만", meaning_vi: "Nhưng mà", explanation: "Nối hai vế tương phản nhau.", example_kr: "한국어는 어렵지만 재미있어요.", example_vi: "Tiếng Hàn khó nhưng mà thú vị." },
      { pattern: "V + (으)려고 하다", meaning_vi: "Định làm gì / Để làm gì", explanation: "Diễn tả ý định hoặc mục đích của hành động.", example_kr: "내일 친구를 만나려고 해요.", example_vi: "Ngày mai tôi định gặp bạn." },
    ],
    vocabularies: [
      { word_kr: "여보세요", meaning_vi: "A lô (nghe điện thoại)", romanization: "yeoboseyo", example_kr: "여보세요, 지금 통화 가능해요?", example_vi: "A lô, bây giờ bạn nghe máy được không?" },
      { word_kr: "전화번호", meaning_vi: "Số điện thoại", romanization: "jeonhwabeonho", example_kr: "전화번호가 몇 번이에요?", example_vi: "Số điện thoại của bạn là số mấy?" },
      { word_kr: "문자를 보내다", meaning_vi: "Gửi tin nhắn", romanization: "munjareul bonaeda", example_kr: "나중에 문자 보낼게요.", example_vi: "Lát nữa tôi sẽ nhắn tin nhé." },
      { word_kr: "통화 중이다", meaning_vi: "Đang bận máy", romanization: "tonghwa jungida", example_kr: "지금 통화 중이에요.", example_vi: "Hiện tại máy đang bận." },
    ],
  },
  {
    order: 13,
    title: "Bài 13: 생일 (Sinh nhật)",
    description: "Chúc mừng sinh nhật, chuẩn bị quà tặng và giải thích lý do.",
    icon: "🎂",
    color: "green",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Chúc mừng sinh nhật và tặng quà",
        context: "Tặng quà sinh nhật và giải thích lý do không đến được tiệc.",
        lines: [
          { speaker: "A", korean_text: "생일 축하해요! 이거 생일 선물이에요.", romanization: "Saengil chukhahaeyo! Igeo saengil seonmurieyo.", vietnamese_text: "Chúc mừng sinh nhật! Đây là quà sinh nhật của bạn." },
          { speaker: "B", korean_text: "와, 정말 고마워요! 우리 같이 케이크를 먹을까요?", romanization: "Wa, jeongmal gomawoyo! Uri gachi keikeureul meogeulkkayo?", vietnamese_text: "Oa, cảm ơn bạn nhiều lắm! Chúng ta cùng ăn bánh kem nhé?" },
          { speaker: "A", korean_text: "좋아요! 그런데 아파서 술은 못 마셔요.", romanization: "Joayo! Geureonde apaseo sureun mot masyeoyo.", vietnamese_text: "Được thôi! Nhưng vì bị ốm nên tôi không uống rượu được." },
        ],
      },
    ],
    grammars: [
      { pattern: "V/A + 아/어서 (nguyên nhân)", meaning_vi: "Vì... nên...", explanation: "Nêu lý do, nguyên nhân (vế sau không chia quá khứ hay mệnh lệnh).", example_kr: "바빠서 파티에 못 갔어요.", example_vi: "Vì bận nên tôi đã không thể đến bữa tiệc." },
      { pattern: "V + (으)ㄹ까요?", meaning_vi: "...nhé? / Chúng ta cùng... nhé?", explanation: "Hỏi ý kiến hoặc rủ người nghe làm cùng.", example_kr: "무슨 선물을 살까요?", example_vi: "Chúng ta nên mua quà gì nhỉ?" },
      { pattern: "못 + V", meaning_vi: "Không thể (do khách quan / năng lực)", explanation: "Khác với 안 (không muốn), 못 là không có khả năng làm.", example_kr: "매워서 못 먹어요.", example_vi: "Vì cay nên tôi không ăn được." },
    ],
    vocabularies: [
      { word_kr: "생일", meaning_vi: "Sinh nhật", romanization: "saengil", example_kr: "오늘이 제 생일이에요.", example_vi: "Hôm nay là sinh nhật của tôi." },
      { word_kr: "선물", meaning_vi: "Món quà", romanization: "seonmul", example_kr: "꽃을 선물했어요.", example_vi: "Tôi đã tặng hoa." },
      { word_kr: "축하하다", meaning_vi: "Chúc mừng", romanization: "chukhahada", example_kr: "합격을 축하합니다!", example_vi: "Chúc mừng bạn đã đỗ!" },
      { word_kr: "파티", meaning_vi: "Bữa tiệc", romanization: "pati", example_kr: "생일 파티에 초대했어요.", example_vi: "Tôi đã mời đến tiệc sinh nhật." },
    ],
  },
  {
    order: 14,
    title: "Bài 14: 취미 (Sở thích)",
    description: "Nói về sở thích cá nhân, tần suất và khả năng làm được việc gì.",
    icon: "🎨",
    color: "blue",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Chia sẻ sở thích và khả năng",
        context: "Hỏi về sở thích cuối tuần và khả năng bơi lội.",
        lines: [
          { speaker: "A", korean_text: "란 씨, 취미가 뭐예요?", romanization: "Ran-ssi, chwimiga mwoyeyo?", vietnamese_text: "Lan ơi, sở thích của bạn là gì vậy?" },
          { speaker: "Lan", korean_text: "제 취미는 사진 찍기예요. 가끔 여행을 가요.", romanization: "Je chwimineun sajin jjikgiyeyo. Gakkeum yeohaeng-eul gayo.", vietnamese_text: "Sở thích của mình là chụp ảnh. Thỉnh thoảng mình đi du lịch." },
          { speaker: "A", korean_text: "수영할 수 있어요?", romanization: "Suyeonghal su isseoyo?", vietnamese_text: "Bạn có biết bơi không?" },
          { speaker: "Lan", korean_text: "아니요, 수영을 할 수 없어요. 하지만 테니스는 잘 쳐요.", romanization: "Aniyo, suyeongeul hal su eopseoyo. Hajiman teniseuneun jal chyeoyo.", vietnamese_text: "Không, mình không biết bơi. Nhưng mình đánh tennis giỏi." },
        ],
      },
    ],
    grammars: [
      { pattern: "V + (으)ㄹ 수 있다 / 없다", meaning_vi: "Có thể / Không thể làm gì", explanation: "Diễn tả khả năng hoặc điều kiện thực hiện hành động.", example_kr: "한국어 신문을 읽을 수 있어요.", example_vi: "Tôi có thể đọc báo tiếng Hàn." },
      { pattern: "V + 기 / 는 것", meaning_vi: "Việc... (danh từ hóa động từ)", explanation: "Biến động từ thành cụm danh từ để làm chủ ngữ/tân ngữ.", example_kr: "제 취미는 음악 듣기예요.", example_vi: "Sở thích của tôi là nghe nhạc." },
      { pattern: "Bất quy tắc của ㄷ", meaning_vi: "ㄷ → ㄹ khi gặp nguyên âm", explanation: "듣다 → 들어요, 걷다 → 걸어요, 묻다 → 물어요.", example_kr: "저는 한국 노래를 자주 들어요.", example_vi: "Tôi thường xuyên nghe nhạc Hàn." },
    ],
    vocabularies: [
      { word_kr: "취미", meaning_vi: "Sở thích", romanization: "chwimi", example_kr: "취미가 비슷해요.", example_vi: "Sở thích giống nhau." },
      { word_kr: "사진을 찍다", meaning_vi: "Chụp ảnh", romanization: "sajineul jjikda", example_kr: "경치를 찍는 것을 좋아해요.", example_vi: "Tôi thích chụp phong cảnh." },
      { word_kr: "수영하다", meaning_vi: "Bơi lội", romanization: "suyeonghada", example_kr: "수영장에서 수영해요.", example_vi: "Tôi bơi ở hồ bơi." },
      { word_kr: "자주 / 가끔", meaning_vi: "Thường xuyên / Thỉnh thoảng", romanization: "jaju / gakkeum", example_kr: "주말에 자주 만나요.", example_vi: "Cuối tuần thường gặp nhau." },
    ],
  },
  {
    order: 15,
    title: "Bài 15: 교통 (1) (Giao thông 1)",
    description: "Hỏi cách đi lại bằng phương tiện công cộng và thời gian di chuyển.",
    icon: "🚇",
    color: "purple",
    level: "TOPIK 1 - Sơ cấp 1",
    dialogues: [
      {
        title: "Hỏi đường đi bằng tàu điện ngầm",
        context: "Hỏi cách đi từ nhà đến trường và mất bao lâu.",
        lines: [
          { speaker: "A", korean_text: "집에서 학교까지 어떻게 가요?", romanization: "Jibeseo hakgyokkaji eotteoke gayo?", vietnamese_text: "Từ nhà đến trường bạn đi bằng gì?" },
          { speaker: "B", korean_text: "지하철로 가요. 가끔 버스를 타요.", romanization: "Jihacheollo gayo. Gakkeum beoseureul tayo.", vietnamese_text: "Tôi đi bằng tàu điện ngầm. Thỉnh thoảng tôi đi xe buýt." },
          { speaker: "A", korean_text: "시간이 얼마나 걸려요?", romanization: "Sigani eolmana geollyeoyo?", vietnamese_text: "Mất bao lâu vậy?" },
          { speaker: "B", korean_text: "보통 30분쯤 걸려요.", romanization: "Botong samsipbunjjeum geollyeoyo.", vietnamese_text: "Thông thường mất khoảng 30 phút." },
        ],
      },
      {
        title: "Đi mua sắm bằng xe buýt",
        context: "Nói mục đích di chuyển đến trung tâm thương mại.",
        lines: [
          { speaker: "A", korean_text: "어디에 가요?", romanization: "Eodie gayo?", vietnamese_text: "Bạn đi đâu vậy?" },
          { speaker: "B", korean_text: "구두를 사러 백화점에 가요.", romanization: "Gudureul sareo baekhwajeome gayo.", vietnamese_text: "Tôi đi trung tâm thương mại để mua giày." },
        ],
      },
    ],
    grammars: [
      { pattern: "N1 + 에서 N2 + 까지", meaning_vi: "Từ (nơi 1) đến (nơi 2)", explanation: "Chỉ điểm xuất phát và điểm đến.", example_kr: "서울에서 부산까지 KTX로 가요.", example_vi: "Từ Seoul đến Busan đi bằng tàu KTX." },
      { pattern: "N + (으)로 (phương tiện)", meaning_vi: "Bằng (phương tiện)", explanation: "Chỉ phương tiện đi lại hoặc công cụ.", example_kr: "비행기로 한국에 왔어요.", example_vi: "Tôi đến Hàn Quốc bằng máy bay." },
      { pattern: "V + (으)러 가다 / 오다", meaning_vi: "Đi / Đến để làm gì", explanation: "Chỉ mục đích di chuyển (chỉ đi với động từ di chuyển).", example_kr: "친구를 만나러 카페에 가요.", example_vi: "Tôi đi quán cà phê để gặp bạn." },
    ],
    vocabularies: [
      { word_kr: "지하철", meaning_vi: "Tàu điện ngầm", romanization: "jihacheol", example_kr: "지하철이 아주 빨라요.", example_vi: "Tàu điện ngầm rất nhanh." },
      { word_kr: "버스", meaning_vi: "Xe buýt", romanization: "beoseu", example_kr: "버스를 갈아타요.", example_vi: "Tôi chuyển xe buýt." },
      { word_kr: "택시 / 비행기", meaning_vi: "Taxi / Máy bay", romanization: "taeksi / bihaenggi", example_kr: "택시를 탔어요.", example_vi: "Tôi đã đi taxi." },
      { word_kr: "걸리다", meaning_vi: "Mất (thời gian)", romanization: "geollida", example_kr: "20분쯤 걸려요.", example_vi: "Mất khoảng 20 phút." },
    ],
  },
];
