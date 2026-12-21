import { SeedDialogue, SeedGrammar, SeedVocab } from "@/lib/topik1-curriculum";

export const EXTRA_DIALOGUES_BY_TOPIC: Record<string, SeedDialogue[]> = {
  "Bài 03: 일상생활 (Sinh hoạt hàng ngày)": [
    {
      title: "Hỏi thói quen đọc sách và nghe nhạc",
      context: "Hai người bạn trò chuyện về sở thích sinh hoạt thường ngày.",
      lines: [
        { speaker: "Minho", korean_text: "란 씨는 보통 집에서 무엇을 합니까?", romanization: "Ran-ssineun botong jibeseo mueoseul hamnikka?", vietnamese_text: "Lan thường làm gì ở nhà vậy?" },
        { speaker: "Lan", korean_text: "저는 음악을 듣습니다. 그리고 신문을 읽습니다.", romanization: "Jeoneun eumageul deutseumnida. Geurigo sinmuneul ikseumnida.", vietnamese_text: "Tôi nghe nhạc. Và tôi đọc báo nữa." },
        { speaker: "Minho", korean_text: "한국 음악을 좋아합니까?", romanization: "Hanguk eumageul joahamnikka?", vietnamese_text: "Bạn có thích nhạc Hàn Quốc không?" },
        { speaker: "Lan", korean_text: "네, 아주 좋아합니다!", romanization: "Ne, aju joahamnida!", vietnamese_text: "Vâng, tôi rất thích ạ!" },
      ],
    },
  ],
  "Bài 04: 날짜와 요일 (Ngày và thứ)": [
    {
      title: "Hỏi ngày sinh nhật và ngày kỷ niệm",
      context: "Hỏi thăm ngày sinh nhật của bạn bằng số Hán Hàn và tháng.",
      lines: [
        { speaker: "A", korean_text: "생일이 몇 월 며칠입니까?", romanization: "Saengiri myeot wol myeochir-imnikka?", vietnamese_text: "Sinh nhật của bạn là ngày mấy tháng mấy?" },
        { speaker: "B", korean_text: "유월 십오일입니다.", romanization: "Yuwol siboil-imnida.", vietnamese_text: "Là ngày 15 tháng 6." },
        { speaker: "A", korean_text: "이번 주 금요일이네요! 축하합니다.", romanization: "Ibeon ju geumyoil-ineyo! Chukhahamnida.", vietnamese_text: "Là thứ Sáu tuần này nhỉ! Chúc mừng bạn nhé." },
      ],
    },
  ],
  "Bài 05: 하루 일과 (Công việc trong ngày)": [
    {
      title: "Hỏi giờ đi làm và tan tầm",
      context: "Hỏi lịch trình làm việc buổi sáng và buổi tối.",
      lines: [
        { speaker: "A", korean_text: "보통 몇 시에 출근해요?", romanization: "Botong myeot sie chulgeunhaeyo?", vietnamese_text: "Thường mấy giờ bạn đi làm?" },
        { speaker: "B", korean_text: "아침 여덟 시 반에 출근해요. 그리고 여섯 시에 퇴근해요.", romanization: "Achim yeodeol si bane chulgeunhaeyo. Geurigo yeoseot sie toegeunhaeyo.", vietnamese_text: "Tôi đi làm lúc 8 giờ rưỡi sáng. Và tan tầm lúc 6 giờ." },
        { speaker: "A", korean_text: "저녁에 보통 뭐 해요?", romanization: "Jeonyeoge botong mwo haeyo?", vietnamese_text: "Buổi tối bạn thường làm gì?" },
        { speaker: "B", korean_text: "한국어를 배우고, 열한 시쯤 자요.", romanization: "Hangugeoreul baeugo, yeolhan sijjeum jayo.", vietnamese_text: "Tôi học tiếng Hàn rồi ngủ khoảng 11 giờ." },
      ],
    },
  ],
  "Bài 06: 주말 (Cuối tuần)": [
    {
      title: "Rủ bạn đi dã ngoại và ăn ngoài",
      context: "Lên kế hoạch cho ngày Chủ Nhật cuối tuần.",
      lines: [
        { speaker: "A", korean_text: "이번 일요일에 시간이 있어요?", romanization: "Ibeon iryoire sigani isseoyo?", vietnamese_text: "Chủ Nhật này bạn có thời gian không?" },
        { speaker: "B", korean_text: "네, 특별히 약속이 없어요.", romanization: "Ne, teukbyeori yaksogi eopseoyo.", vietnamese_text: "Có, mình không có hẹn gì đặc biệt." },
        { speaker: "A", korean_text: "그럼 공원에 소풍갑시다. 그리고 저녁에 외식합시다.", romanization: "Geureom gongwone sopunggapsida. Geurigo jeonyeoge oesikhapsida.", vietnamese_text: "Vậy chúng ta đi dã ngoại ở công viên nhé. Rồi buổi tối đi ăn ngoài." },
      ],
    },
  ],
  "Bài 08: 음식 (Thức ăn)": [
    {
      title: "Thanh toán và nhận xét món ăn",
      context: "Khen món ăn ngon và gọi nhân viên tính tiền tại quán.",
      lines: [
        { speaker: "Khách", korean_text: "음식이 정말 맛있네요! 맵지도 않고 딱 좋아요.", romanization: "Eumsigi jeongmal masitneyo! Maepjido anko ttak joayo.", vietnamese_text: "Món ăn ngon thật đấy! Không bị cay mà vừa vặn lắm." },
        { speaker: "Bạn", korean_text: "맞아요. 저기요, 여기 계산서 좀 주세요.", romanization: "Majayo. Jeogiyo, yeogi gyesanseo jom juseyo.", vietnamese_text: "Đúng rồi. Anh/chị ơi, cho tôi xin hóa đơn tính tiền ạ." },
        { speaker: "Nhân viên", korean_text: "네, 카운터에서 계산해 드리겠습니다.", romanization: "Ne, kaunteoeseo gyesanhae deurigetseumnida.", vietnamese_text: "Vâng, mời quý khách thanh toán tại quầy ạ." },
      ],
    },
  ],
  "Bài 09: 집 (Nhà cửa)": [
    {
      title: "Miêu tả phòng và vị trí đồ đạc",
      context: "Giới thiệu căn phòng mới thuê cho bạn.",
      lines: [
        { speaker: "A", korean_text: "새 집은 어때요? 방이 넓어요?", romanization: "Sae jibeun eottaeyo? Bangi neolbeoyo?", vietnamese_text: "Nhà mới thế nào? Phòng có rộng không?" },
        { speaker: "B", korean_text: "네, 거실도 크고 부엌도 깨끗해요.", romanization: "Ne, geosildo keugo bueokdo kkaekkeuthaeyo.", vietnamese_text: "Có, phòng khách rộng và bếp cũng sạch sẽ nữa." },
        { speaker: "A", korean_text: "책상은 어디에 놓았어요?", romanization: "Chaeksangeun eodie noasseoyo?", vietnamese_text: "Bạn đặt bàn học ở đâu vậy?" },
        { speaker: "B", korean_text: "창문 옆에 놓았어요. 침대 앞에 책장도 있어요.", romanization: "Changmun yeope noasseoyo. Chimdae ape chaekjangdo isseoyo.", vietnamese_text: "Mình đặt cạnh cửa sổ. Trước giường còn có tủ sách nữa." },
      ],
    },
  ],
  "Bài 10: 가족 (Gia đình)": [
    {
      title: "Hỏi thăm tuổi tác và nơi sống của ông bà",
      context: "Dùng kính ngữ hỏi thăm về ông bà nội.",
      lines: [
        { speaker: "A", korean_text: "할아버지께서는 연세가 어떻게 되세요?", romanization: "Harabeojikkeseoneun yeonsega eotteoke doeseyo?", vietnamese_text: "Ông nội bạn bao nhiêu tuổi rồi ạ?" },
        { speaker: "B", korean_text: "올해 일흔다섯 살이세요. 아주 건강하세요.", romanization: "Olhae ilheundaseot sariseyo. Aju geonganghaseyo.", vietnamese_text: "Năm nay ông 75 tuổi rồi. Ông rất khỏe mạnh." },
        { speaker: "A", korean_text: "할아버지께서도 서울에 사세요?", romanization: "Harabeojikkeseodo Seoure saseyo?", vietnamese_text: "Ông bạn cũng sống ở Seoul ạ?" },
        { speaker: "B", korean_text: "아니요, 고향에 계세요.", romanization: "Aniyo, gohyang-e gyeseyo.", vietnamese_text: "Không, ông đang ở quê." },
      ],
    },
  ],
  "Bài 11: 날씨 (Thời tiết)": [
    {
      title: "Xem dự báo thời tiết và chuẩn bị ô",
      context: "Nhắc bạn mang theo ô vì chiều nay trời sẽ mưa.",
      lines: [
        { speaker: "A", korean_text: "오늘 오후부터 비가 올 거예요.", romanization: "Oneul ohubuteo biga ol geoyeyo.", vietnamese_text: "Chiều nay trời sẽ bắt đầu mưa đấy." },
        { speaker: "B", korean_text: "정말요? 아침에는 구름이 조금 끼고 따뜻했는데요.", romanization: "Jeongmallyo? Achimeneun gureumi jogeum kkigo ttatteuthaenneundeyo.", vietnamese_text: "Thật sao? Buổi sáng trời hơi có mây và ấm áp mà." },
        { speaker: "A", korean_text: "네, 바람도 불고 쌀쌀해질 거예요. 우산 꼭 챙기세요!", romanization: "Ne, baramdo bulgo ssalssalhaejil geoyeyo. Usan kkok chaenggiseyo!", vietnamese_text: "Ừ, gió sẽ thổi và trời se lạnh đấy. Nhớ mang theo ô nhé!" },
      ],
    },
  ],
  "Bài 12: 전화 (1) (Điện thoại 1)": [
    {
      title: "Nhờ chuyển máy và để lại lời nhắn",
      context: "Gọi đến công ty nhờ chuyển máy cho đồng nghiệp.",
      lines: [
        { speaker: "A", korean_text: "여보세요, 김민수 씨 좀 바꿔 주시겠어요?", romanization: "Yeoboseyo, Kim Minsu-ssi jom bakkwo jusigesseoyo?", vietnamese_text: "A lô, làm ơn chuyển máy cho anh Kim Minsu giúp tôi được không ạ?" },
        { speaker: "Lễ tân", korean_text: "죄송하지만 지금 잠깐 외출하셨는데요. 메모 전해 드릴까요?", romanization: "Joesonghajiman jigeum jamkkan oechulhasyeonneundeyo. Memo jeonhae deurilkkayo?", vietnamese_text: "Xin lỗi nhưng anh ấy vừa ra ngoài một chút. Tôi có thể chuyển lời nhắn giúp không ạ?" },
        { speaker: "A", korean_text: "네, 나중에 다시 전화하겠다고 전해 주세요.", romanization: "Ne, najunge dasi jeonhwahagetdago jeonhae juseyo.", vietnamese_text: "Vâng, nhắn giúp tôi là lát nữa tôi sẽ gọi lại nhé." },
      ],
    },
  ],
  "Bài 13: 생일 (Sinh nhật)": [
    {
      title: "Mời bạn dự tiệc sinh nhật",
      context: "Gửi lời mời bạn bè đến dự tiệc sinh nhật tối thứ Bảy.",
      lines: [
        { speaker: "A", korean_text: "이번 주 토요일이 제 생일이에요. 파티에 올 수 있어요?", romanization: "Ibeon ju toyoiri je saengirieyo. Patie ol su isseoyo?", vietnamese_text: "Thứ Bảy tuần này là sinh nhật mình. Bạn có đến dự tiệc được không?" },
        { speaker: "B", korean_text: "물론이지요! 몇 시에 어디에서 해요?", romanization: "Mullonijiyo! Myeot sie eodieseo haeyo?", vietnamese_text: "Tất nhiên rồi! Mấy giờ và ở đâu vậy?" },
        { speaker: "A", korean_text: "저녁 여섯 시에 학교 앞 식당에서 할 거예요.", romanization: "Jeonyeok yeoseot sie hakgyo ap sikdang-eseo hal geoyeyo.", vietnamese_text: "6 giờ tối ở nhà hàng trước trường nhé." },
      ],
    },
  ],
  "Bài 14: 취미 (Sở thích)": [
    {
      title: "Rủ bạn chơi thể thao cuối tuần",
      context: "Hỏi tần suất chơi cầu lông và hẹn đi đánh cầu lông.",
      lines: [
        { speaker: "A", korean_text: "주말에 주로 무슨 운동을 해요?", romanization: "Jumare juro museun undong-eul haeyo?", vietnamese_text: "Cuối tuần bạn thường chơi môn thể thao nào?" },
        { speaker: "B", korean_text: "저는 배드민턴 치는 것을 좋아해요. 일주일에 두 번쯤 쳐요.", romanization: "Jeoneun baedeuminteon chineun geoseul joahaeyo. Iljuire du beonjjeum chyeoyo.", vietnamese_text: "Mình thích đánh cầu lông. Một tuần mình đánh khoảng 2 lần." },
        { speaker: "A", korean_text: "저도 배드민턴을 조금 칠 수 있어요. 같이 칠래요?", romanization: "Jeodo baedeuminteoneul jogeum chil su isseoyo. Gachi chillaeyo?", vietnamese_text: "Mình cũng biết đánh một chút. Chúng ta cùng đánh nhé?" },
      ],
    },
  ],
};

export const EXTRA_GRAMMARS_BY_TOPIC: Record<string, SeedGrammar[]> = {
  "Mua sắm & Hỏi đường": [
    {
      pattern: "V + 아/어 보다",
      meaning_vi: "Thử làm gì đó",
      explanation: "Dùng khi muốn thử mặc quần áo, thử ăn món mới hoặc trải nghiệm việc gì.",
      example_kr: "이 코트를 입어 봐도 돼요?",
      example_vi: "Tôi mặc thử chiếc áo khoác này được không?",
    },
    {
      pattern: "V + 아/어도 되다",
      meaning_vi: "Làm... cũng được / Có được phép... không?",
      explanation: "Dùng để xin phép hoặc cho phép làm một hành động.",
      example_kr: "사진을 찍어도 돼요?",
      example_vi: "Tôi chụp ảnh ở đây có được không?",
    },
    {
      pattern: "N + (으)로 가다 / 돌다",
      meaning_vi: "Đi về phía / Rẽ sang hướng",
      explanation: "Chỉ hướng rẽ hoặc di chuyển khi hỏi đường.",
      example_kr: "사거리에서 왼쪽으로 도세요.",
      example_vi: "Ở ngã tư hãy rẽ sang bên trái.",
    },
  ],
};

export const EXTRA_VOCAB_BY_TOPIC: Record<string, SeedVocab[]> = {
  "Mua sắm & Hỏi đường": [
    { word_kr: "사거리", meaning_vi: "Ngã tư", romanization: "sageori", example_kr: "사거리에서 오른쪽으로 가세요.", example_vi: "Ở ngã tư hãy rẽ phải." },
    { word_kr: "똑바로", meaning_vi: "Đi thẳng", romanization: "ttokbaro", example_kr: "앞으로 똑바로 가세요.", example_vi: "Hãy đi thẳng về phía trước." },
    { word_kr: "건너편", meaning_vi: "Phía đối diện", romanization: "geonneopyeon", example_kr: "은행 건너편에 있어요.", example_vi: "Nó ở phía đối diện ngân hàng." },
    { word_kr: "탈의실", meaning_vi: "Phòng thử đồ", romanization: "taruisil", example_kr: "탈의실이 어디예요?", example_vi: "Phòng thử đồ ở đâu ạ?" },
    { word_kr: "사이즈", meaning_vi: "Kích cỡ (Size)", romanization: "saijeu", example_kr: "더 큰 사이즈 있어요?", example_vi: "Có size lớn hơn không ạ?" },
    { word_kr: "어울리다", meaning_vi: "Hợp (với ai đó)", romanization: "eoullida", example_kr: "이 색깔이 잘 어울려요.", example_vi: "Màu này rất hợp với bạn." },
  ],
  "Quán cà phê & Gọi món": [
    { word_kr: "아이스", meaning_vi: "Đá (đồ uống lạnh)", romanization: "aiseu", example_kr: "아이스 라떼 주세요.", example_vi: "Cho tôi một ly Latte đá." },
    { word_kr: "따뜻한 것", meaning_vi: "Đồ uống nóng", romanization: "ttatteuthan geot", example_kr: "따뜻한 아메리카노 주세요.", example_vi: "Cho tôi một ly Americano nóng." },
    { word_kr: "영수증", meaning_vi: "Hóa đơn", romanization: "yeongsujeung", example_kr: "영수증 드릴까요?", example_vi: "Quý khách có lấy hóa đơn không ạ?" },
    { word_kr: "와이파이", meaning_vi: "Wi-Fi", romanization: "waipai", example_kr: "와이파이 비밀번호가 뭐예요?", example_vi: "Mật khẩu Wi-Fi là gì ạ?" },
  ],
};
