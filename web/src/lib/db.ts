import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { TOPIK1_SOCAP1_LESSONS } from "@/lib/topik1-curriculum";
import {
  EXTRA_DIALOGUES_BY_TOPIC,
  EXTRA_GRAMMARS_BY_TOPIC,
  EXTRA_VOCAB_BY_TOPIC,
} from "@/lib/topik1-enrichment";
import { TOPIK1_FULL_VOCAB_BY_LESSON } from "@/lib/topik1-full-vocab";

const IS_VERCEL = process.env.VERCEL === "1";
const BUNDLED_DB_PATH = path.join(process.cwd(), "data", "korea_speaking.db");
const DATA_DIR = IS_VERCEL ? "/tmp" : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "korea_speaking.db");

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  // On Vercel serverless, copy bundled read-only SQLite DB into writable /tmp on cold start
  if (IS_VERCEL && !fs.existsSync(DB_PATH) && fs.existsSync(BUNDLED_DB_PATH)) {
    fs.copyFileSync(BUNDLED_DB_PATH, DB_PATH);
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  initSchema(db);
  seedIfEmpty(db);

  dbInstance = db;
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_stats (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      xp INTEGER NOT NULL DEFAULT 0,
      streak INTEGER NOT NULL DEFAULT 1,
      hearts INTEGER NOT NULL DEFAULT 5,
      daily_goal INTEGER NOT NULL DEFAULT 50,
      today_xp INTEGER NOT NULL DEFAULT 0,
      last_practice_date TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      icon TEXT NOT NULL DEFAULT '🗣️',
      color TEXT NOT NULL DEFAULT 'green',
      level TEXT NOT NULL DEFAULT 'Sơ cấp 1',
      order_index INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS dialogues (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      context TEXT NOT NULL DEFAULT '',
      is_ai_generated INTEGER NOT NULL DEFAULT 0,
      completed_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS dialogue_lines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dialogue_id INTEGER NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0,
      speaker TEXT NOT NULL DEFAULT 'A',
      korean_text TEXT NOT NULL,
      romanization TEXT NOT NULL DEFAULT '',
      vietnamese_text TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (dialogue_id) REFERENCES dialogues(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS vocabularies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER,
      level TEXT NOT NULL DEFAULT 'TOPIK 1 - Sơ cấp 1',
      word_kr TEXT NOT NULL,
      meaning_vi TEXT NOT NULL,
      romanization TEXT NOT NULL DEFAULT '',
      example_kr TEXT NOT NULL DEFAULT '',
      example_vi TEXT NOT NULL DEFAULT '',
      mastery_level INTEGER NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      wrong_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS grammars (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      topic_id INTEGER,
      level TEXT NOT NULL DEFAULT 'TOPIK 1 - Sơ cấp 1',
      pattern TEXT NOT NULL,
      meaning_vi TEXT NOT NULL,
      explanation TEXT NOT NULL DEFAULT '',
      example_kr TEXT NOT NULL DEFAULT '',
      example_vi TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS practice_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      line_id INTEGER,
      dialogue_id INTEGER,
      score INTEGER NOT NULL DEFAULT 0,
      recognized_text TEXT NOT NULL DEFAULT '',
      feedback TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      display_name TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_dialogue_progress (
      user_id INTEGER NOT NULL,
      dialogue_id INTEGER NOT NULL,
      completed_count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, dialogue_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (dialogue_id) REFERENCES dialogues(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_vocab_progress (
      user_id INTEGER NOT NULL,
      vocab_id INTEGER NOT NULL,
      mastery_level INTEGER NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      wrong_count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, vocab_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (vocab_id) REFERENCES vocabularies(id) ON DELETE CASCADE
    );
  `);

  // Safe migration for existing DBs: add level column to vocabularies if missing
  const cols = db.prepare("PRAGMA table_info(vocabularies)").all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === "level")) {
    db.exec("ALTER TABLE vocabularies ADD COLUMN level TEXT NOT NULL DEFAULT 'TOPIK 1 - Sơ cấp 1';");
  }

  // Normalize legacy level names to TOPIK level labels
  db.exec(`
    UPDATE topics SET level = 'TOPIK 1 - Sơ cấp 1' WHERE level = 'Sơ cấp 1';
    UPDATE topics SET level = 'TOPIK 1 - Sơ cấp 2' WHERE level = 'Sơ cấp 2';
    UPDATE topics SET level = 'TOPIK 2 - Trung cấp' WHERE level = 'Trung cấp';
    UPDATE topics SET level = 'TOPIK 2 - Cao cấp' WHERE level = 'Cao cấp';
  `);
}

function seedIfEmpty(db: DatabaseSync) {
  const stats = db.prepare("SELECT COUNT(*) as count FROM user_stats").get() as { count: number };
  if (stats.count === 0) {
    const today = new Date().toISOString().slice(0, 10);
    db.prepare(
      "INSERT INTO user_stats (id, xp, streak, hearts, daily_goal, today_xp, last_practice_date) VALUES (1, 120, 3, 5, 50, 20, ?)"
    ).run(today);
  }

  const topicCount = db.prepare("SELECT COUNT(*) as count FROM topics").get() as { count: number };
  if (topicCount.count === 0) {

  const insertTopic = db.prepare(
    "INSERT INTO topics (title, description, icon, color, level, order_index) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const insertDialogue = db.prepare(
    "INSERT INTO dialogues (topic_id, title, context, is_ai_generated) VALUES (?, ?, ?, 0)"
  );
  const insertLine = db.prepare(
    "INSERT INTO dialogue_lines (dialogue_id, order_index, speaker, korean_text, romanization, vietnamese_text) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const insertVocab = db.prepare(
    "INSERT INTO vocabularies (topic_id, word_kr, meaning_vi, romanization, example_kr, example_vi, mastery_level) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );

  // Topic 1: Chào hỏi & Làm quen
  const t1 = insertTopic.run(
    "Chào hỏi & Làm quen",
    "Giao tiếp cơ bản khi mới gặp mặt, hỏi tên và quốc tịch.",
    "👋",
    "green",
    "Sơ cấp 1",
    1
  ).lastInsertRowid;

  const d1 = insertDialogue.run(
    t1,
    "Gặp gỡ lần đầu ở quán cà phê",
    "Hai người bạn mới quen nhau giới thiệu tên và quốc tịch."
  ).lastInsertRowid;

  const d1Lines = [
    ["Minho", "안녕하세요! 저는 민호예요.", "Annyeonghaseyo! Jeoneun Minho-yeyo.", "Xin chào! Tôi là Minho."],
    ["Lan", "안녕하세요, 민호 씨. 저는 란이에요.", "Annyeonghaseyo, Minho-ssi. Jeoneun Ran-ieyo.", "Xin chào anh Minho. Tôi là Lan."],
    ["Minho", "란 씨는 베트남 사람이에요?", "Ran-ssineun Beteunam saram-ieyo?", "Bạn Lan là người Việt Nam à?"],
    ["Lan", "네, 맞아요. 만나서 반갑습니다!", "Ne, majayo. Mannaseo bangapseumnida!", "Vâng, đúng rồi. Rất vui được gặp bạn!"],
  ];
  d1Lines.forEach((l, idx) => insertLine.run(d1, idx + 1, l[0], l[1], l[2], l[3]));

  const t1Vocabs = [
    ["안녕하세요", "Xin chào", "annyeonghaseyo", "안녕하세요! 잘 지냈어요?", "Xin chào! Bạn khỏe không?", 2],
    ["저는", "Tôi (khiêm nhường)", "jeoneun", "저는 학생이에요.", "Tôi là học sinh.", 2],
    ["사람", "Người", "saram", "한국 사람이에요.", "Là người Hàn Quốc.", 1],
    ["반갑습니다", "Rất vui được gặp", "bangapseumnida", "만나서 반갑습니다.", "Rất vui được gặp bạn.", 1],
  ];
  t1Vocabs.forEach((v) => insertVocab.run(t1, v[0], v[1], v[2], v[3], v[4], v[5]));

  // Topic 2: Quán cà phê & Gọi món
  const t2 = insertTopic.run(
    "Quán cà phê & Gọi món",
    "Đặt đồ uống, hỏi giá và thanh toán tại quán cà phê Hàn Quốc.",
    "☕",
    "blue",
    "Sơ cấp 1",
    2
  ).lastInsertRowid;

  const d2 = insertDialogue.run(
    t2,
    "Gọi Americano đá mang đi",
    "Khách hàng gọi đồ uống tại quầy thu ngân."
  ).lastInsertRowid;

  const d2Lines = [
    ["Nhân viên", "어서 오세요. 주문하시겠어요?", "Eoseo oseyo. Jumunhasigesseoyo?", "Xin mời vào. Quý khách muốn gọi món ạ?"],
    ["Bạn", "아이스 아메리카노 한 잔 주세요.", "Aiseu amerikano han jan juseyo.", "Cho tôi một ly Americano đá ạ."],
    ["Nhân viên", "드시고 가세요, 아니면 포장해 드릴까요?", "Deusigo gaseyo, animyeon pojanghae deurilkkayo?", "Quý khách dùng tại quán hay mang đi ạ?"],
    ["Bạn", "포장해 주세요. 얼마예요?", "Pojanghae juseyo. Eolmayeyo?", "Gói mang đi giúp tôi. Bao nhiêu tiền ạ?"],
  ];
  d2Lines.forEach((l, idx) => insertLine.run(d2, idx + 1, l[0], l[1], l[2], l[3]));

  const t2Vocabs = [
    ["주문하다", "Gọi món / Đặt hàng", "jumunhada", "지금 주문할게요.", "Tôi sẽ gọi món ngay bây giờ.", 1],
    ["한 잔", "Một ly / Một cốc", "han jan", "커피 한 잔 주세요.", "Cho tôi một ly cà phê.", 1],
    ["포장하다", "Đóng gói mang đi", "pojanghada", "이거 포장해 주세요.", "Làm ơn gói cái này mang đi giúp tôi.", 0],
    ["얼마예요?", "Bao nhiêu tiền vậy?", "eolmayeyo?", "이 가방 얼마예요?", "Cái túi này bao nhiêu tiền vậy?", 2],
  ];
  t2Vocabs.forEach((v) => insertVocab.run(t2, v[0], v[1], v[2], v[3], v[4], v[5]));

  // Topic 3: Mua sắm & Hỏi đường
  const t3 = insertTopic.run(
    "Mua sắm & Hỏi đường",
    "Hỏi đường đến ga tàu điện ngầm và mặc cả khi đi mua sắm.",
    "🛍️",
    "purple",
    "Sơ cấp 2",
    3
  ).lastInsertRowid;

  const d3 = insertDialogue.run(
    t3,
    "Hỏi đường ra ga tàu điện",
    "Hỏi người qua đường vị trí ga tàu điện ngầm gần nhất."
  ).lastInsertRowid;

  const d3Lines = [
    ["Bạn", "실례지만, 지하철역이 어디에 있어요?", "Sillyejiman, jihacheoryeogi eodie isseoyo?", "Xin lỗi, ga tàu điện ngầm ở đâu vậy ạ?"],
    ["Người dân", "저기 사거리에서 오른쪽으로 가세요.", "Jeogi sageorieseo oreunjjogeuro gaseyo.", "Ở ngã tư đằng kia, bạn rẽ phải nhé."],
    ["Bạn", "여기서 멀어요?", "Yeogiseo meoreoyo?", "Từ đây đến đó có xa không ạ?"],
    ["Người dân", "아니요, 걸어서 5분쯤 걸려요.", "Aniyo, georeoseo obunjjeum geollyeoyo.", "Không, đi bộ mất khoảng 5 phút thôi."],
  ];
  d3Lines.forEach((l, idx) => insertLine.run(d3, idx + 1, l[0], l[1], l[2], l[3]));

  const t3Vocabs = [
    ["실례지만", "Xin lỗi nhưng mà...", "sillyejiman", "실례지만 몇 시예요?", "Xin lỗi, mấy giờ rồi ạ?", 0],
    ["지하철역", "Ga tàu điện ngầm", "jihacheoryeok", "지하철역이 가까워요.", "Ga tàu điện ngầm ở gần.", 0],
    ["오른쪽", "Bên phải", "oreunjjok", "오른쪽으로 도세요.", "Hãy rẽ sang bên phải.", 1],
  ];
  t3Vocabs.forEach((v) => insertVocab.run(t3, v[0], v[1], v[2], v[3], v[4], v[5]));
  }

  // Ensure each starter topic has multiple dialogues (2-3 dialogues per topic)
  const dialogueCount = db.prepare("SELECT COUNT(*) as count FROM dialogues").get() as { count: number };
  if (dialogueCount.count <= 3) {
    const insertDialogue = db.prepare(
      "INSERT INTO dialogues (topic_id, title, context, is_ai_generated) VALUES (?, ?, ?, 0)"
    );
    const insertLine = db.prepare(
      "INSERT INTO dialogue_lines (dialogue_id, order_index, speaker, korean_text, romanization, vietnamese_text) VALUES (?, ?, ?, ?, ?, ?)"
    );

    const topics = db.prepare("SELECT id, title FROM topics ORDER BY id ASC").all() as Array<{
      id: number;
      title: string;
    }>;

    const topic1 = topics.find((t) => t.title.includes("Chào hỏi"));
    if (topic1) {
      const existing = db.prepare("SELECT COUNT(*) as c FROM dialogues WHERE topic_id = ?").get(topic1.id) as { c: number };
      if (existing.c < 2) {
        const d1b = insertDialogue.run(
          topic1.id,
          "Hỏi thăm sức khỏe & công việc",
          "Chào hỏi đồng nghiệp hoặc bạn bè vào buổi sáng."
        ).lastInsertRowid;
        [
          ["Jisoo", "좋은 아침이에요! 잘 지냈어요?", "Joeun achimieyo! Jal jinaesseoyo?", "Chào buổi sáng! Dạo này bạn khỏe không?"],
          ["Bạn", "네, 잘 지냈어요. 지수 씨는요?", "Ne, jal jinaesseoyo. Jisu-ssineunyo?", "Vâng, tôi khỏe. Còn Jisoo thì sao?"],
          ["Jisoo", "저도 괜찮아요. 요즘 바빠요?", "Jeodo gwaenchanayo. Yojeum bappayo?", "Tôi cũng ổn. Dạo này bạn có bận không?"],
          ["Bạn", "조금 바쁘지만 재미있어요.", "Jogeum bappeujiman jaemiisseoyo.", "Hơi bận một chút nhưng rất vui."],
        ].forEach((l, idx) => insertLine.run(d1b, idx + 1, l[0], l[1], l[2], l[3]));

        const d1c = insertDialogue.run(
          topic1.id,
          "Tạm biệt & Hẹn gặp lại",
          "Nói lời tạm biệt sau buổi gặp mặt."
        ).lastInsertRowid;
        [
          ["Minho", "오늘 정말 즐거웠어요.", "Oneul jeongmal jeulgeowosseoyo.", "Hôm nay thật sự rất vui."],
          ["Bạn", "저도요! 조심히 들어가세요.", "Jeodoyo! Josimhi deureogaseyo.", "Tôi cũng vậy! Bạn về cẩn thận nhé."],
          ["Minho", "네, 내일 또 만나요!", "Ne, naeil tto mannayo!", "Vâng, ngày mai gặp lại nhé!"],
        ].forEach((l, idx) => insertLine.run(d1c, idx + 1, l[0], l[1], l[2], l[3]));
      }
    }

    const topic2 = topics.find((t) => t.title.includes("Quán cà phê"));
    if (topic2) {
      const existing = db.prepare("SELECT COUNT(*) as c FROM dialogues WHERE topic_id = ?").get(topic2.id) as { c: number };
      if (existing.c < 2) {
        const d2b = insertDialogue.run(
          topic2.id,
          "Hỏi mật khẩu Wi-Fi & Chọn bánh ngọt",
          "Hỏi nhân viên mật khẩu Wi-Fi và gọi thêm bánh."
        ).lastInsertRowid;
        [
          ["Bạn", "저기요, 와이파이 비밀번호가 뭐예요?", "Jeogiyo, waipai bimilbeonhoga mwoyeyo?", "Xin lỗi, mật khẩu Wi-Fi là gì vậy ạ?"],
          ["Nhân viên", "영수증 아래에 적혀 있어요.", "Yeongsujeung araee jeokhyeo isseoyo.", "Có ghi ở phía dưới hóa đơn ạ."],
          ["Bạn", "감사합니다. 치즈케이크 하나도 주세요.", "Gamsahamnida. Chijeukeikeu hanado juseyo.", "Cảm ơn bạn. Cho tôi thêm một miếng bánh phô mai nữa nhé."],
        ].forEach((l, idx) => insertLine.run(d2b, idx + 1, l[0], l[1], l[2], l[3]));
      }
    }

    const topic3 = topics.find((t) => t.title.includes("Mua sắm"));
    if (topic3) {
      const existing = db.prepare("SELECT COUNT(*) as c FROM dialogues WHERE topic_id = ?").get(topic3.id) as { c: number };
      if (existing.c < 2) {
        const d3b = insertDialogue.run(
          topic3.id,
          "Hỏi size và thử quần áo",
          "Mua áo tại cửa hàng thời trang ở Seoul."
        ).lastInsertRowid;
        [
          ["Bạn", "이 티셔츠 입어 봐도 돼요?", "I tisyeocheu ibeo bwado dwaeyo?", "Tôi mặc thử chiếc áo thun này được không?"],
          ["Nhân viên", "네, 탈의실은 저쪽에 있어요.", "Ne, taruisireun jeojjoge isseoyo.", "Vâng, phòng thử đồ ở đằng kia ạ."],
          ["Bạn", "조금 작은 것 같아요. 더 큰 사이즈 있어요?", "Jogeum jageun geot gatayo. Deo keun saijeu isseoyo?", "Hình như hơi nhỏ. Có size lớn hơn không ạ?"],
        ].forEach((l, idx) => insertLine.run(d3b, idx + 1, l[0], l[1], l[2], l[3]));
      }
    }
  }

  // Seed Sơ cấp 1 (TOPIK 1 - Sơ cấp 1) Grammars if empty
  const grammarCount = db.prepare("SELECT COUNT(*) as count FROM grammars").get() as { count: number };
  if (grammarCount.count === 0) {
    const insertGrammar = db.prepare(
      "INSERT INTO grammars (level, pattern, meaning_vi, explanation, example_kr, example_vi) VALUES (?, ?, ?, ?, ?, ?)"
    );
    const soCap1Grammars: Array<[string, string, string, string, string]> = [
      ["N + 이에요 / 예요", "Là (danh từ)", "Danh từ có patchim dùng 이에요, không patchim dùng 예요.", "저는 베트남 사람이에요.", "Tôi là người Việt Nam."],
      ["N + 은 / 는", "Trợ từ chủ đề", "Nhấn mạnh chủ ngữ/chủ đề câu. Có patchim dùng 은, không patchim dùng 는.", "오늘은 날씨가 좋아요.", "Hôm nay thời tiết đẹp."],
      ["N + 이 / 가", "Trợ từ chủ ngữ", "Đánh dấu chủ ngữ trong câu. Có patchim dùng 이, không patchim dùng 가.", "커피가 맛있어요.", "Cà phê ngon."],
      ["N + 을 / 를", "Trợ từ tân ngữ", "Đứng sau danh từ làm tân ngữ của ngoại động từ.", "한국어를 공부해요.", "Tôi học tiếng Hàn."],
      ["N + 에 가다 / 오다", "Đi đến / Đến (địa điểm)", "Chỉ hướng di chuyển đến một địa điểm nào đó.", "학교에 가요.", "Tôi đi đến trường."],
      ["N + 에서", "Ở / Tại (nơi diễn ra hành động)", "Chỉ địa điểm nơi một hành động xảy ra.", "카페에서 친구를 만나요.", "Tôi gặp bạn ở quán cà phê."],
      ["V/A + 아요 / 어요", "Đuôi câu hiện tại thân mật", "Chia động từ/tính từ ở hiện tại lịch sự. Gốc có ㅏ/ㅗ dùng 아요, còn lại 어요, 하다 → 해요.", "매일 한국어 연습해요.", "Mỗi ngày tôi luyện tập tiếng Hàn."],
      ["V/A + 았/었어요", "Thì quá khứ", "Diễn tả hành động hoặc trạng thái đã xảy ra trong quá khứ.", "어제 불고기를 먹었어요.", "Hôm qua tôi đã ăn thịt bò nướng."],
      ["V + (으)ㄹ 거예요", "Thì tương lai / Dự định", "Diễn tả kế hoạch hoặc việc sẽ làm trong tương lai.", "내일 서울에 갈 거예요.", "Ngày mai tôi sẽ đi Seoul."],
      ["안 + V/A", "Không (phủ định)", "Đặt trước động từ/tính từ để phủ định (với N하다 đặt trước 하다: 공부 안 해요).", "매운 음식을 안 먹어요.", "Tôi không ăn đồ cay."],
      ["V + 고 싶다", "Muốn làm gì", "Diễn tả mong muốn của người nói (ngôi thứ 1/2).", "한국에 여행 가고 싶어요.", "Tôi muốn đi du lịch Hàn Quốc."],
      ["N + 주세요", "Xin hãy cho (danh từ)", "Dùng khi gọi món hoặc yêu cầu lịch sự.", "물 한 잔 주세요.", "Cho tôi một ly nước ạ."],
    ];
    soCap1Grammars.forEach((g) =>
      insertGrammar.run("TOPIK 1 - Sơ cấp 1", g[0], g[1], g[2], g[3], g[4])
    );
  }

  // Link starter grammars to starter topics if not linked yet
  const unlinkedGrammarCount = db
    .prepare("SELECT COUNT(*) as count FROM grammars WHERE topic_id IS NULL AND level = 'TOPIK 1 - Sơ cấp 1'")
    .get() as { count: number };
  if (unlinkedGrammarCount.count > 0) {
    const t1 = db.prepare("SELECT id FROM topics WHERE title LIKE '%Chào hỏi%' LIMIT 1").get() as
      | { id: number }
      | undefined;
    const t2 = db.prepare("SELECT id FROM topics WHERE title LIKE '%Quán cà phê%' LIMIT 1").get() as
      | { id: number }
      | undefined;

    if (t1) {
      db.prepare(
        "UPDATE grammars SET topic_id = ? WHERE topic_id IS NULL AND pattern IN ('N + 이에요 / 예요', 'N + 은 / 는', 'N + 이 / 가', 'V/A + 아요 / 어요')"
      ).run(t1.id);
    }
    if (t2) {
      db.prepare(
        "UPDATE grammars SET topic_id = ? WHERE topic_id IS NULL AND pattern IN ('N + 주세요', 'N + 을 / 를', 'N + 에서', 'V + 고 싶다')"
      ).run(t2.id);
    }
  }

  // Seed core Sơ cấp 1 (TOPIK 1 - Sơ cấp 1) Vocabularies if minimal
  const vocabCount = db.prepare("SELECT COUNT(*) as count FROM vocabularies").get() as { count: number };
  if (vocabCount.count <= 12) {
    const insertVocab = db.prepare(
      "INSERT INTO vocabularies (level, word_kr, meaning_vi, romanization, example_kr, example_vi, mastery_level) VALUES (?, ?, ?, ?, ?, ?, 0)"
    );
    const soCap1Vocabs: Array<[string, string, string, string, string]> = [
      ["감사합니다", "Cảm ơn", "gamsahamnida", "도와주셔서 감사합니다.", "Cảm ơn vì đã giúp đỡ."],
      ["죄송합니다", "Xin lỗi (trang trọng)", "joesonghamnida", "늦어서 죄송합니다.", "Xin lỗi vì đã đến muộn."],
      ["네 / 아니요", "Vâng / Không", "ne / aniyo", "네, 알겠습니다.", "Vâng, tôi hiểu rồi."],
      ["이름", "Tên", "ireum", "이름이 뭐예요?", "Tên bạn là gì?"],
      ["학생", "Học sinh / Sinh viên", "haksaeng", "저는 대학생이에요.", "Tôi là sinh viên đại học."],
      ["선생님", "Giáo viên", "seonsaengnim", "선생님이 친절해요.", "Giáo viên rất thân thiện."],
      ["친구", "Bạn bè", "chingu", "주말에 친구를 만나요.", "Cuối tuần tôi gặp bạn."],
      ["가족", "Gia đình", "gajok", "우리 가족은 네 명이에요.", "Gia đình tôi có bốn người."],
      ["오늘", "Hôm nay", "oneul", "오늘 뭐 해요?", "Hôm nay bạn làm gì?"],
      ["내일", "Ngày mai", "naeil", "내일 만나요.", "Ngày mai gặp nhé."],
      ["어제", "Hôm qua", "eoje", "어제 영화를 봤어요.", "Hôm qua tôi đã xem phim."],
      ["물", "Nước", "mul", "차가운 물 주세요.", "Cho tôi nước lạnh ạ."],
      ["밥", "Cơm / Bữa ăn", "bap", "아침 밥 먹었어요?", "Bạn đã ăn sáng chưa?"],
      ["가다", "Đi", "gada", "집에 가요.", "Tôi về nhà."],
      ["오다", "Đến", "oda", "친구가 우리 집에 와요.", "Bạn tôi đến nhà tôi."],
      ["먹다", "Ăn", "meokda", "김밥을 먹어요.", "Tôi ăn kimbap."],
      ["마시다", "Uống", "masida", "주스를 마셔요.", "Tôi uống nước ép."],
      ["공부하다", "Học", "gongbuhada", "매일 한국어를 공부해요.", "Mỗi ngày tôi học tiếng Hàn."],
      ["좋아하다", "Thích", "joahada", "한국 음악을 좋아해요.", "Tôi thích nhạc Hàn Quốc."],
      ["맛있다", "Ngon", "masitda", "떡볶이가 정말 맛있어요.", "Tteokbokki thật sự rất ngon."],
    ];
    soCap1Vocabs.forEach((v) =>
      insertVocab.run("TOPIK 1 - Sơ cấp 1", v[0], v[1], v[2], v[3], v[4])
    );
  }

  // Seed all 15 lessons from Giáo trình Tiếng Hàn Tổng Hợp - Sơ cấp 1 (idempotent)
  const seededFlag = db
    .prepare("SELECT value FROM app_settings WHERE key = 'seeded_topik1_textbook_v1'")
    .get() as { value: string } | undefined;

  if (!seededFlag) {
    const findTopic = db.prepare("SELECT id FROM topics WHERE title = ?");
    const insertTopic = db.prepare(
      "INSERT INTO topics (title, description, icon, color, level, order_index) VALUES (?, ?, ?, ?, ?, ?)"
    );
    const insertDialogue = db.prepare(
      "INSERT INTO dialogues (topic_id, title, context, is_ai_generated) VALUES (?, ?, ?, 0)"
    );
    const insertLine = db.prepare(
      "INSERT INTO dialogue_lines (dialogue_id, order_index, speaker, korean_text, romanization, vietnamese_text) VALUES (?, ?, ?, ?, ?, ?)"
    );
    const insertGrammar = db.prepare(
      "INSERT INTO grammars (topic_id, level, pattern, meaning_vi, explanation, example_kr, example_vi) VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    const insertVocab = db.prepare(
      "INSERT INTO vocabularies (topic_id, level, word_kr, meaning_vi, romanization, example_kr, example_vi, mastery_level) VALUES (?, ?, ?, ?, ?, ?, ?, 0)"
    );

    for (const lesson of TOPIK1_SOCAP1_LESSONS) {
      const existingTopic = findTopic.get(lesson.title) as { id: number } | undefined;
      if (existingTopic) continue;

      const topicId = Number(
        insertTopic.run(
          lesson.title,
          lesson.description,
          lesson.icon,
          lesson.color,
          lesson.level,
          100 + lesson.order
        ).lastInsertRowid
      );

      for (const dlg of lesson.dialogues) {
        const dlgId = Number(insertDialogue.run(topicId, dlg.title, dlg.context).lastInsertRowid);
        dlg.lines.forEach((l, idx) => {
          insertLine.run(dlgId, idx + 1, l.speaker, l.korean_text, l.romanization, l.vietnamese_text);
        });
      }

      for (const g of lesson.grammars) {
        insertGrammar.run(
          topicId,
          lesson.level,
          g.pattern,
          g.meaning_vi,
          g.explanation,
          g.example_kr,
          g.example_vi
        );
      }

      for (const v of lesson.vocabularies) {
        insertVocab.run(
          topicId,
          lesson.level,
          v.word_kr,
          v.meaning_vi,
          v.romanization,
          v.example_kr,
          v.example_vi
        );
      }
    }

    db.prepare(
      "INSERT INTO app_settings (key, value) VALUES ('seeded_topik1_textbook_v1', '1') ON CONFLICT(key) DO UPDATE SET value = '1'"
    ).run();
  }

  // Seed full basic vocabulary list extracted from all 15 lessons of the Sơ cấp 1 textbook
  const fullVocabFlag = db
    .prepare("SELECT value FROM app_settings WHERE key = 'seeded_topik1_full_vocab_v1'")
    .get() as { value: string } | undefined;

  if (!fullVocabFlag) {
    const findTopic = db.prepare("SELECT id, level FROM topics WHERE title = ?");
    const checkVocab = db.prepare(
      "SELECT id FROM vocabularies WHERE topic_id = ? AND word_kr = ?"
    );
    const insertVocab = db.prepare(
      "INSERT INTO vocabularies (topic_id, level, word_kr, meaning_vi, romanization, example_kr, example_vi, mastery_level) VALUES (?, ?, ?, ?, '', '', '', 0)"
    );

    for (const [topicTitle, items] of Object.entries(TOPIK1_FULL_VOCAB_BY_LESSON)) {
      const topicRow = findTopic.get(topicTitle) as { id: number; level: string } | undefined;
      if (!topicRow) continue;

      for (const item of items) {
        const exists = checkVocab.get(topicRow.id, item.word_kr);
        if (!exists) {
          insertVocab.run(topicRow.id, topicRow.level, item.word_kr, item.meaning_vi);
        }
      }
    }

    db.prepare(
      "INSERT INTO app_settings (key, value) VALUES ('seeded_topik1_full_vocab_v1', '1') ON CONFLICT(key) DO UPDATE SET value = '1'"
    ).run();
  }

  // Seed missing numbers, months, time, and money vocabularies + grammars + money dialogue
  const numbersMoneyFlag = db
    .prepare("SELECT value FROM app_settings WHERE key = 'seeded_topik1_numbers_money_v1'")
    .get() as { value: string } | undefined;

  if (!numbersMoneyFlag) {
    const findTopic = db.prepare("SELECT id, level FROM topics WHERE title = ?");
    const checkVocab = db.prepare(
      "SELECT id FROM vocabularies WHERE topic_id = ? AND word_kr = ?"
    );
    const insertVocab = db.prepare(
      "INSERT INTO vocabularies (topic_id, level, word_kr, meaning_vi, romanization, example_kr, example_vi, mastery_level) VALUES (?, ?, ?, ?, '', '', '', 0)"
    );

    for (const title of [
      "Bài 04: 날짜와 요일 (Ngày và thứ)",
      "Bài 05: 하루 일과 (Công việc trong ngày)",
      "Bài 07: 물건 사기 (1) (Mua sắm 1)",
    ]) {
      const topicRow = findTopic.get(title) as { id: number; level: string } | undefined;
      const items = TOPIK1_FULL_VOCAB_BY_LESSON[title] || [];
      if (!topicRow) continue;
      for (const item of items) {
        if (!checkVocab.get(topicRow.id, item.word_kr)) {
          insertVocab.run(topicRow.id, topicRow.level, item.word_kr, item.meaning_vi);
        }
      }
    }

    const checkGrammar = db.prepare("SELECT id FROM grammars WHERE topic_id = ? AND pattern = ?");
    const insertGrammar = db.prepare(
      "INSERT INTO grammars (topic_id, level, pattern, meaning_vi, explanation, example_kr, example_vi) VALUES (?, ?, ?, ?, ?, ?, ?)"
    );

    const t4 = findTopic.get("Bài 04: 날짜와 요일 (Ngày và thứ)") as { id: number; level: string } | undefined;
    if (t4) {
      const g4List = [
        [
          "Số Hán Hàn + 년 / 월 / 일",
          "Đọc Năm / Tháng / Ngày",
          "Thứ tự đọc từ lớn đến nhỏ: Năm (년) → Tháng (월) → Ngày (일). Ngoại lệ: tháng 6 là 유월, tháng 10 là 시월.",
          "2026년 12월 19일이에요.",
          "Là ngày 19 tháng 12 năm 2026.",
        ],
        [
          "몇 월 며칠이에요?",
          "Ngày mấy tháng mấy?",
          "Dùng 몇 월 để hỏi tháng và 며칠 (không viết 몇 일) để hỏi ngày.",
          "오늘이 몇 월 며칠이에요?",
          "Hôm nay là ngày mấy tháng mấy?",
        ],
      ];
      for (const g of g4List) {
        if (!checkGrammar.get(t4.id, g[0])) {
          insertGrammar.run(t4.id, t4.level, g[0], g[1], g[2], g[3], g[4]);
        }
      }
    }

    const t5 = findTopic.get("Bài 05: 하루 일과 (Công việc trong ngày)") as { id: number; level: string } | undefined;
    if (t5) {
      const g5List = [
        [
          "Số thuần Hàn + 시 / Số Hán Hàn + 분",
          "Cách nói Giờ và Phút",
          "Giờ (시) dùng số thuần Hàn (한 시, 두 시, 세 시, 네 시...); Phút (분) dùng số Hán Hàn (오 분, 십 분...). 30 phút có thể nói là 반.",
          "지금 오후 세 시 삼십 분(세 시 반)이에요.",
          "Bây giờ là 3 giờ 30 phút chiều.",
        ],
      ];
      for (const g of g5List) {
        if (!checkGrammar.get(t5.id, g[0])) {
          insertGrammar.run(t5.id, t5.level, g[0], g[1], g[2], g[3], g[4]);
        }
      }
    }

    const t7 = findTopic.get("Bài 07: 물건 사기 (1) (Mua sắm 1)") as { id: number; level: string } | undefined;
    if (t7) {
      const g7List = [
        [
          "Số Hán Hàn (백 / 천 / 만) + 원",
          "Cách đếm và đọc tiền Won (원)",
          "Đếm tiền dùng hoàn toàn số Hán Hàn theo đơn vị 100 (백), 1.000 (천), 10.000 (만). Lưu ý: số 1 đứng trước 백/천/만 được bỏ (1.000 = 천 원, 10.000 = 만 원).",
          "이 구두는 오만 오천 원이에요.",
          "Đôi giày này giá 55.000 won.",
        ],
      ];
      for (const g of g7List) {
        if (!checkGrammar.get(t7.id, g[0])) {
          insertGrammar.run(t7.id, t7.level, g[0], g[1], g[2], g[3], g[4]);
        }
      }

      const checkDlg = db.prepare("SELECT id FROM dialogues WHERE topic_id = ? AND title = ?");
      if (!checkDlg.get(t7.id, "Đếm tiền, hỏi giá và trả giá")) {
        const dlgId = Number(
          db
            .prepare(
              "INSERT INTO dialogues (topic_id, title, context, is_ai_generated) VALUES (?, ?, ?, 0)"
            )
            .run(
              t7.id,
              "Đếm tiền, hỏi giá và trả giá",
              "Thực hành nghe và đọc các mệnh giá tiền won (천 원, 만 원) khi mua sắm."
            ).lastInsertRowid
        );
        const insertLine = db.prepare(
          "INSERT INTO dialogue_lines (dialogue_id, order_index, speaker, korean_text, romanization, vietnamese_text) VALUES (?, ?, ?, ?, ?, ?)"
        );
        [
          ["Khách", "이 가방하고 모자 모두 얼마예요?", "I gabanghago moja modu eolmayeyo?", "Cái túi này và cái mũ tổng cộng bao nhiêu tiền ạ?"],
          ["Chủ quán", "가방은 삼만 오천 원이고, 모자는 만 이천 원이에요.", "Gabangeun samman ocheon wonigo, mojaneun man icheon wonieyo.", "Túi 35.000 won, còn mũ 12.000 won ạ."],
          ["Khách", "모두 사만 칠천 원이에요? 조금만 깎아 주세요.", "Modu saman chilcheon wonieyo? Jogeumman kkakka juseyo.", "Tổng cộng là 47.000 won ạ? Bớt cho tôi một chút nhé."],
          ["Chủ quán", "그럼 사만 오천 원에 드릴게요. 카드로 계산하세요?", "Geureom saman ocheon wone deurilgeyo. Kadeuro gyesanhaseyo?", "Vậy tôi lấy 45.000 won thôi nhé. Bạn thanh toán bằng thẻ ạ?"],
          ["Khách", "아니요, 현금으로 오만 원 드릴게요.", "Aniyo, hyeongeumeuro oman won deurilgeyo.", "Không, tôi gửi 50.000 won tiền mặt ạ."],
          ["Chủ quán", "네, 여기 거스름돈 오천 원 있습니다. 감사합니다!", "Ne, yeogi geoseureumdon ocheon won itseumnida. Gamsahamnida!", "Vâng, đây là 5.000 won tiền thừa ạ. Cảm ơn quý khách!"],
        ].forEach((l, idx) => insertLine.run(dlgId, idx + 1, l[0], l[1], l[2], l[3]));
      }
    }

    db.prepare(
      "INSERT INTO app_settings (key, value) VALUES ('seeded_topik1_numbers_money_v1', '1') ON CONFLICT(key) DO UPDATE SET value = '1'"
    ).run();
  }

  // Enrich dialogues (to >=2 per lesson) + Sơ cấp 2 grammar/vocab
  const enrichFlag = db
    .prepare("SELECT value FROM app_settings WHERE key = 'seeded_topik1_enrichment_v1'")
    .get() as { value: string } | undefined;

  if (!enrichFlag) {
    const findTopic = db.prepare("SELECT id, level FROM topics WHERE title = ?");
    const checkDlg = db.prepare("SELECT id FROM dialogues WHERE topic_id = ? AND title = ?");
    const insertDlg = db.prepare(
      "INSERT INTO dialogues (topic_id, title, context, is_ai_generated) VALUES (?, ?, ?, 0)"
    );
    const insertLine = db.prepare(
      "INSERT INTO dialogue_lines (dialogue_id, order_index, speaker, korean_text, romanization, vietnamese_text) VALUES (?, ?, ?, ?, ?, ?)"
    );

    for (const [topicTitle, dlgs] of Object.entries(EXTRA_DIALOGUES_BY_TOPIC)) {
      const topicRow = findTopic.get(topicTitle) as { id: number; level: string } | undefined;
      if (!topicRow) continue;
      for (const dlg of dlgs) {
        if (checkDlg.get(topicRow.id, dlg.title)) continue;
        const dlgId = Number(insertDlg.run(topicRow.id, dlg.title, dlg.context).lastInsertRowid);
        dlg.lines.forEach((l, idx) => {
          insertLine.run(dlgId, idx + 1, l.speaker, l.korean_text, l.romanization, l.vietnamese_text);
        });
      }
    }

    const checkGrammar = db.prepare("SELECT id FROM grammars WHERE topic_id = ? AND pattern = ?");
    const insertGrammar = db.prepare(
      "INSERT INTO grammars (topic_id, level, pattern, meaning_vi, explanation, example_kr, example_vi) VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    for (const [topicTitle, grs] of Object.entries(EXTRA_GRAMMARS_BY_TOPIC)) {
      const topicRow = findTopic.get(topicTitle) as { id: number; level: string } | undefined;
      if (!topicRow) continue;
      for (const g of grs) {
        if (!checkGrammar.get(topicRow.id, g.pattern)) {
          insertGrammar.run(
            topicRow.id,
            topicRow.level,
            g.pattern,
            g.meaning_vi,
            g.explanation,
            g.example_kr,
            g.example_vi
          );
        }
      }
    }

    const checkVocab = db.prepare("SELECT id FROM vocabularies WHERE topic_id = ? AND word_kr = ?");
    const insertVocab = db.prepare(
      "INSERT INTO vocabularies (topic_id, level, word_kr, meaning_vi, romanization, example_kr, example_vi, mastery_level) VALUES (?, ?, ?, ?, ?, ?, ?, 0)"
    );
    for (const [topicTitle, vocs] of Object.entries(EXTRA_VOCAB_BY_TOPIC)) {
      const topicRow = findTopic.get(topicTitle) as { id: number; level: string } | undefined;
      if (!topicRow) continue;
      for (const v of vocs) {
        if (!checkVocab.get(topicRow.id, v.word_kr)) {
          insertVocab.run(
            topicRow.id,
            topicRow.level,
            v.word_kr,
            v.meaning_vi,
            v.romanization,
            v.example_kr,
            v.example_vi
          );
        }
      }
    }

    db.prepare(
      "INSERT INTO app_settings (key, value) VALUES ('seeded_topik1_enrichment_v1', '1') ON CONFLICT(key) DO UPDATE SET value = '1'"
    ).run();
  }
}

export function addXp(amount: number) {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  const current = db.prepare("SELECT * FROM user_stats WHERE id = 1").get() as {
    xp: number;
    streak: number;
    today_xp: number;
    last_practice_date: string;
  };

  let newStreak = current.streak;
  let newTodayXp = current.today_xp;

  if (current.last_practice_date !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    newStreak = current.last_practice_date === yesterday ? current.streak + 1 : 1;
    newTodayXp = amount;
  } else {
    newTodayXp += amount;
  }

  db.prepare(
    "UPDATE user_stats SET xp = xp + ?, streak = ?, today_xp = ?, last_practice_date = ? WHERE id = 1"
  ).run(amount, newStreak, newTodayXp, today);

  return db.prepare("SELECT * FROM user_stats WHERE id = 1").get();
}
