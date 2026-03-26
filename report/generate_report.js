const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, PageBreak, LevelFormat, Header, Footer, PageNumber
} = require("docx");

const DIAGRAMS = path.join(__dirname, "diagrams");
const OUT = path.join(__dirname, "Отчет_ЛР3_SyntaxLens.docx");

function img(filename, w, h) {
  const data = fs.readFileSync(path.join(DIAGRAMS, filename));
  return new ImageRun({
    type: "png",
    data,
    transformation: { width: w, height: h },
    altText: { title: filename, description: filename, name: filename },
  });
}

function caption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 360 },
    children: [new TextRun({ text, italics: true, size: 24, font: "Times New Roman" })],
  });
}

function heading1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 200 },
    children: [new TextRun({ text, bold: true, size: 32, font: "Times New Roman" })],
  });
}

function heading2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 160 },
    children: [new TextRun({ text, bold: true, size: 28, font: "Times New Roman" })],
  });
}

function heading3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 120 },
    children: [new TextRun({ text, bold: true, size: 26, font: "Times New Roman" })],
  });
}

function para(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 360 },
    indent: opts.indent ? { firstLine: 720 } : undefined,
    alignment: opts.center ? AlignmentType.CENTER : AlignmentType.JUSTIFIED,
    children: [new TextRun({ text, size: 28, font: "Times New Roman", ...opts })],
  });
}

function boldPara(label, text) {
  return new Paragraph({
    spacing: { after: 120, line: 360 },
    children: [
      new TextRun({ text: label, bold: true, size: 28, font: "Times New Roman" }),
      new TextRun({ text, size: 28, font: "Times New Roman" }),
    ],
  });
}

const border = { style: BorderStyle.SINGLE, size: 1, color: "999999" };
const borders = { top: border, bottom: border, left: border, right: border };

function cell(text, opts = {}) {
  return new TableCell({
    borders,
    width: opts.width ? { size: opts.width, type: WidthType.DXA } : undefined,
    shading: opts.header ? { fill: "D9E2F3", type: ShadingType.CLEAR } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text,
            size: 22,
            font: "Times New Roman",
            bold: !!opts.header,
          }),
        ],
      }),
    ],
  });
}

function makeTable(headers, rows, colWidths) {
  const tw = colWidths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: tw, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [
      new TableRow({
        children: headers.map((h, i) => cell(h, { header: true, width: colWidths[i] })),
      }),
      ...rows.map(
        (r) =>
          new TableRow({
            children: r.map((c, i) => cell(c, { width: colWidths[i] })),
          })
      ),
    ],
  });
}

// =========== BUILD DOCUMENT ===========
const children = [];

// ===== TITLE PAGE =====
const titleLines = [
  { text: "Министерство образования Республики Беларусь", size: 26 },
  { text: "Учреждение образования", size: 26 },
  { text: "Белорусский государственный университет информатики и радиоэлектроники", size: 26 },
  { text: "", size: 26 },
  { text: "Факультет информационных технологий и управления", size: 26 },
  { text: "Кафедра интеллектуальных информационных технологий", size: 26 },
];

for (const l of titleLines) {
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [new TextRun({ text: l.text, size: l.size, font: "Times New Roman" })],
    })
  );
}

// Spacing
children.push(new Paragraph({ spacing: { before: 1200 } }));

children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [
      new TextRun({ text: 'Отчет по лабораторной работе №3', bold: true, size: 36, font: "Times New Roman" }),
    ],
  })
);
children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 80 },
    children: [
      new TextRun({
        text: 'по курсу "Естественно-языковой интерфейс интеллектуальных систем"',
        size: 28,
        font: "Times New Roman",
      }),
    ],
  })
);
children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [new TextRun({ text: "Вариант 7", bold: true, size: 28, font: "Times New Roman" })],
  })
);

children.push(new Paragraph({ spacing: { before: 800 } }));

// Authors
const authLines = [
  "Выполнили:",
  "Студентки гр. 321702\t\t\t\tБанкевич Я.Д.",
  "\t\t\t\t\t\t\tРублевская Е.А.",
  "\t\t\t\t\t\t\tСергиевич Д.П.",
  "",
  "Проверил:\t\t\t\t\tКрапивин Ю.Б.",
];
for (const l of authLines) {
  children.push(
    new Paragraph({
      spacing: { after: 60 },
      children: [new TextRun({ text: l, size: 28, font: "Times New Roman" })],
    })
  );
}

children.push(new Paragraph({ spacing: { before: 1600 } }));
children.push(
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Минск 2026", size: 28, font: "Times New Roman" })],
  })
);
children.push(new Paragraph({ children: [new PageBreak()] }));

// ===== ТЕМА =====
children.push(heading1("Тема"));
children.push(para("Синтаксический анализ текстов естественного языка", { indent: true }));

// ===== ЦЕЛЬ =====
children.push(heading1("Цель"));
children.push(
  para(
    "Освоить принципы разработки прикладных сервисных программ для решения задачи анализа текста естественного языка.",
    { indent: true }
  )
);

// ===== ЗАДАЧИ =====
children.push(heading1("Задачи лабораторной работы"));
children.push(
  para(
    "Задача заключалась в проектировании и программной реализации структур хранения данных и алгоритмов их обработки, необходимых в рамках следующих базовых требований к разрабатываемому приложению:",
    { indent: true }
  )
);

const tasks = [
  "входные данные \u2013 текст заданного естественного языка;",
  "выходные данные \u2013 структуры, полученные при проведении автоматического синтаксического анализа предложений входного текста;",
  "взаимодействие с пользователем посредством графического интерфейса (интерфейс должен быть интуитивно-понятным и дружественным пользователю);",
  "наличие системы средств помощи пользователю;",
  "обеспечение возможности построения, сохранения, просмотра, редактирования, документирования автоматически получаемого результата либо заданной его части;",
  "поддержка различных форматов представления входных данных.",
];
for (const t of tasks) {
  children.push(
    new Paragraph({
      spacing: { after: 80, line: 360 },
      numbering: { reference: "bullets", level: 0 },
      children: [new TextRun({ text: t, size: 28, font: "Times New Roman" })],
    })
  );
}
children.push(para("Вариант 7: Английский язык, формат TXT.", { bold: true, indent: true }));

// ===== ОБЩАЯ ХАРАКТЕРИСТИКА =====
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(heading1("Общая характеристика"));
children.push(
  para(
    "В рамках данной лабораторной работы было разработано веб-приложение SyntaxLens для автоматического синтаксического анализа текстов на английском языке. Приложение выполняет полный лингвистический разбор: токенизацию, лемматизацию, POS-тегирование, анализ синтаксических зависимостей (dependency parsing), оценку сложности предложений, распознавание именованных сущностей (NER), а также обнаружение слов-паразитов и семантических паразитов с помощью LLM (Groq API).",
    { indent: true }
  )
);
children.push(
  para(
    "Приложение построено по архитектуре клиент-сервер: React-фронтенд и FastAPI-бэкенд с PostgreSQL в качестве СУБД.",
    { indent: true }
  )
);

// ===== РЕАЛИЗАЦИЯ ТРЕБОВАНИЙ =====
children.push(heading1("Реализация требований"));

children.push(
  makeTable(
    ["Требование задания", "Реализация в приложении"],
    [
      ["Входные данные \u2013 текст на естественном языке", "Загрузка .txt файлов и вставка текста вручную. Язык: английский."],
      ["Выходные данные \u2013 структуры синтаксического анализа", "Токены с POS/tag/dep/head_index, деревья зависимостей, оценка сложности, NER."],
      ["GUI \u2013 интуитивно-понятный интерфейс", "React SPA с Tailwind CSS: sidebar-навигация, карточки, вкладки, drag-and-drop загрузка."],
      ["Система средств помощи пользователю", "Страница Help (/help) со справочными таблицами POS-тегов, зависимостей, примерами и FAQ."],
      ["Построение, сохранение, просмотр, редактирование, документирование результатов", "Сохранение в PostgreSQL, просмотр по предложениям с пагинацией и фильтрами, экспорт JSON/TXT/CSV."],
      ["Поддержка форматов (TXT)", "Реализован формат TXT (согласно варианту 7)."],
      ["Использование NLP-библиотек", "spaCy (en_core_web_lg) \u2013 промышленная NLP-библиотека. Дополнительно: Groq LLM для семантического анализа."],
    ],
    [4000, 5360]
  )
);

// ===== АРХИТЕКТУРА =====
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(heading1("Архитектура приложения"));
children.push(
  para(
    "Приложение построено по трёхуровневой клиент-серверной архитектуре:",
    { indent: true }
  )
);

const archItems = [
  "Frontend (GUI) \u2013 графический интерфейс, отвечает за взаимодействие с пользователем. Реализован на React 18 + TypeScript + Tailwind CSS. Сборка через Vite. Управление состоянием \u2013 Zustand. HTTP-клиент \u2013 Axios.",
  "Backend (API + Business Logic) \u2013 серверная часть, содержит API-эндпоинты (8 роутеров), бизнес-логику обработки текста (NLP Service, Complexity Service, Document Service, Simplifier Service, Parasite Analyzer, Pattern Service), слой доступа к данным (Repositories) и ORM-модели (Document, Sentence, Token).",
  "Database \u2013 PostgreSQL 18.1, развёрнутая в Docker-контейнере. Асинхронное подключение через AsyncPG + SQLAlchemy 2.0.",
  "External API \u2013 Groq Cloud API (модель qwen/qwen3-32b) для обнаружения слов-паразитов и семантических паразитов.",
];
for (const a of archItems) {
  children.push(
    new Paragraph({
      spacing: { after: 100, line: 360 },
      numbering: { reference: "numbers", level: 0 },
      children: [new TextRun({ text: a, size: 28, font: "Times New Roman" })],
    })
  );
}

// Insert structural diagram
children.push(new Paragraph({ spacing: { before: 200 }, alignment: AlignmentType.CENTER, children: [img("01_structural.png", 580, 520)] }));
children.push(caption("Рис. 1. Структурно-функциональная схема приложения SyntaxLens"));

children.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [img("07_component.png", 580, 460)] }));
children.push(caption("Рис. 2. Диаграмма компонентов (UML Component Diagram)"));

// ===== БИБЛИОТЕКИ =====
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(heading1("Используемые библиотеки"));

children.push(heading2("Backend (Python)"));
children.push(
  makeTable(
    ["Библиотека", "Версия", "Назначение"],
    [
      ["FastAPI", "0.135.1", "Веб-фреймворк (async REST API, OpenAPI-документация)"],
      ["Uvicorn", "0.41.0", "ASGI-сервер для запуска FastAPI"],
      ["SQLAlchemy", "2.0.48", "ORM для работы с PostgreSQL (async-режим)"],
      ["AsyncPG", "0.31.0", "Асинхронный драйвер PostgreSQL"],
      ["Alembic", "1.18.4", "Миграции базы данных"],
      ["spaCy", "3.8.11", "NLP: токенизация, POS, dependency parsing, NER"],
      ["en_core_web_lg", "3.8.0", "Модель spaCy для английского (~560 MB)"],
      ["Groq SDK", "1.1.1", "Клиент для Groq Cloud API (LLM)"],
      ["Pydantic", "2.13.1", "Валидация данных, request/response схемы"],
      ["python-multipart", "0.0.22", "Парсинг multipart-форм (загрузка файлов)"],
      ["pytest", "9.0.2", "Фреймворк для юнит-тестирования"],
    ],
    [2200, 1200, 5960]
  )
);

children.push(heading2("Frontend (TypeScript)"));
children.push(
  makeTable(
    ["Библиотека", "Версия", "Назначение"],
    [
      ["React", "18.3.1", "UI-фреймворк (компонентный подход)"],
      ["React Router", "6.28.1", "Клиентская маршрутизация (SPA)"],
      ["Axios", "1.7.9", "HTTP-клиент для запросов к API"],
      ["Zustand", "5.0.3", "Управление состоянием"],
      ["Tailwind CSS", "3.4.17", "Утилитарный CSS-фреймворк"],
      ["Vite", "6.0.5", "Сборщик (HMR, быстрая сборка)"],
      ["TypeScript", "5.7.2", "Статическая типизация"],
    ],
    [2200, 1200, 5960]
  )
);

children.push(heading2("Инфраструктура"));
children.push(
  makeTable(
    ["Компонент", "Версия", "Назначение"],
    [
      ["PostgreSQL", "18.1", "Реляционная СУБД"],
      ["Docker Compose", "\u2013", "Контейнеризация PostgreSQL"],
    ],
    [2200, 1200, 5960]
  )
);

// ===== СТРУКТУРЫ ДАННЫХ =====
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(heading1("Структуры хранения данных"));
children.push(
  para(
    "Данные хранятся в реляционной базе данных PostgreSQL в трёх связанных таблицах:",
    { indent: true }
  )
);

const dataItems = [
  "documents \u2013 загруженные документы. Поля: id (PK), filename, original_format, uploaded_at, raw_text (полный текст), word_count, sentence_count.",
  "sentences \u2013 предложения документа. Поля: id (PK), document_id (FK \u2192 documents, CASCADE DELETE), index, text, complexity_score (0\u2013100), token_count.",
  "tokens \u2013 токены предложения. Поля: id (PK), sentence_id (FK \u2192 sentences, CASCADE DELETE), index, text, lemma, pos (Universal Dependencies), tag (Penn Treebank), dep (dependency relation), head_index (самоссылка), is_stop, is_punct, ent_type.",
];
for (const d of dataItems) {
  children.push(
    new Paragraph({
      spacing: { after: 100, line: 360 },
      numbering: { reference: "numbers2", level: 0 },
      children: [new TextRun({ text: d, size: 28, font: "Times New Roman" })],
    })
  );
}

children.push(
  para(
    "Поле head_index в таблице tokens создаёт неявную самоссылку: каждый токен указывает на свой головной токен в том же предложении, что позволяет восстановить полное дерево синтаксических зависимостей.",
    { indent: true }
  )
);

children.push(new Paragraph({ spacing: { before: 200 }, alignment: AlignmentType.CENTER, children: [img("06_er.png", 560, 300)] }));
children.push(caption("Рис. 3. ER-диаграмма базы данных"));

children.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [img("02_class.png", 580, 620)] }));
children.push(caption("Рис. 4. Диаграмма классов (UML Class Diagram)"));

// ===== АЛГОРИТМЫ =====
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(heading1("Алгоритмы работы программы"));

// Algorithm 1
children.push(heading2("1. Алгоритм загрузки и анализа документа (DocumentService)"));
children.push(para("Цель: выполнить полный синтаксический анализ текстового файла и сохранить результаты в базу данных.", { indent: true }));

const alg1Steps = [
  "1.1. Парсинг файла: пользователь загружает файл .txt через drag-and-drop. Текст извлекается в UTF-8 (с fallback на Latin-1).",
  "1.2. NLP-обработка (spaCy): raw_text передаётся модели en_core_web_lg. Текст разделяется на предложения. Для каждого извлекаются токены: text, lemma, pos, tag, dep, head_index, is_stop, is_punct, ent_type. NLP выполняется в thread pool (run_in_executor).",
  "1.3. Оценка сложности: для каждого предложения вычисляется raw_complexity по формуле: score = depth \u00d7 2.0 + sub_clauses \u00d7 3.0 + avg_dep_dist \u00d7 2.5 + log1p(n) \u00d7 1.5. Все оценки нормализуются в [0, 100].",
  "1.4. Сохранение в БД: создаётся Document, для каждого предложения \u2013 Sentence, для каждого токена \u2013 Token (batch insert). COMMIT.",
  "1.5. Возврат: ProcessingSummary {document_id, sentence_count, token_count, parse_duration_ms}.",
];
for (const s of alg1Steps) {
  children.push(para(s, { indent: true }));
}

children.push(new Paragraph({ spacing: { before: 200 }, alignment: AlignmentType.CENTER, children: [img("03_sequence_upload.png", 580, 530)] }));
children.push(caption("Рис. 5. Sequence-диаграмма загрузки и анализа документа"));

// Algorithm 2
children.push(heading2("2. Алгоритм вычисления сложности (ComplexityService)"));
children.push(para("Цель: оценить синтаксическую сложность предложения числом от 0 до 100.", { indent: true }));
const alg2 = [
  "2.1. Из массива токенов строится дерево зависимостей (карта children по head_index). Определяется ROOT-токен.",
  "2.2. Вычисляются 4 метрики: a) tree_depth \u2013 максимальная глубина дерева (DFS); b) sub_clauses \u2013 количество подчинительных связей (relcl, advcl, ccomp, xcomp, acl); c) avg_dep_dist \u2013 средняя дистанция |head_index \u2212 index|; d) token_count \u2013 log1p(N).",
  "2.3. Взвешенная сумма: raw_score = depth \u00d7 2.0 + sub_clauses \u00d7 3.0 + avg_dep_dist \u00d7 2.5 + log1p(n) \u00d7 1.5.",
  "2.4. Нормализация: normalized = (raw \u2212 min) / (max \u2212 min) \u00d7 100.",
];
for (const s of alg2) { children.push(para(s, { indent: true })); }

children.push(new Paragraph({ spacing: { before: 200 }, alignment: AlignmentType.CENTER, children: [img("08_activity_complexity.png", 400, 500)] }));
children.push(caption("Рис. 6. Диаграмма активности: алгоритм вычисления сложности"));

// Algorithm 3
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(heading2("3. Алгоритм обнаружения слов-паразитов (SimplifierService)"));
children.push(para("Цель: с помощью LLM обнаружить filler words, объяснить почему они избыточны, и предложить очищенную версию.", { indent: true }));
const alg3 = [
  "3.1. Подготовка запроса: System Prompt описывает роль лингвистического редактора и задаёт 4 категории паразитов: discourse markers, hedge words, empty intensifiers, redundant phrases. Критические правила контекста: like как глагол НЕ паразит, just в значении справедливый НЕ паразит и т.д.",
  "3.2. Вызов Groq API: модель qwen/qwen3-32b, температура 0.2, таймаут 10 секунд.",
  "3.3. Парсинг ответа: извлечение JSON-объекта (best-effort), парсинг, при ошибке \u2013 safe_default.",
  "3.4. Нормализация: для каждого filler: {word, index, suggestion: remove|replace}. Валидация поля suggestion.",
  "3.5. Выход: {originalText, hasFillerWords, detectedFillers, simplifiedText}.",
];
for (const s of alg3) { children.push(para(s, { indent: true })); }

children.push(new Paragraph({ spacing: { before: 200 }, alignment: AlignmentType.CENTER, children: [img("04_sequence_simplifier.png", 580, 520)] }));
children.push(caption("Рис. 7. Sequence-диаграмма обнаружения слов-паразитов"));

// Algorithm 4
children.push(heading2("4. Алгоритм обнаружения семантических паразитов (ParasiteAnalyzer)"));
children.push(para("Цель: обнаружить семантическую избыточность (плеоназмы, тавтологии, пустые интенсификаторы, номинализации, размытые существительные).", { indent: true }));
const alg4 = [
  "4.1. На фронтенде из массива токенов строится иерархическое семантическое дерево (SemanticTreeNode: {node_id, word, role, children}).",
  "4.2. Дерево и предложение отправляются в Groq API. Промпт на русском языке описывает 5 типов паразитов.",
  "4.3. Валидация: проверка что node_id каждого паразита существует в дереве. Фильтрация невалидных.",
  "4.4. Оценка чистоты: purity_score = (1 \u2212 parasites_count / total_nodes) \u00d7 100.",
];
for (const s of alg4) { children.push(para(s, { indent: true })); }

children.push(new Paragraph({ spacing: { before: 200 }, alignment: AlignmentType.CENTER, children: [img("05_sequence_parasites.png", 580, 460)] }));
children.push(caption("Рис. 8. Sequence-диаграмма обнаружения семантических паразитов"));

// Algorithm 5
children.push(heading2("5. Алгоритм поиска грамматических паттернов (PatternService)"));
children.push(para("Цель: найти предложения с заданной грамматической конструкцией.", { indent: true }));
const alg5 = [
  "5.1. Вход: PatternQuery {source_pos, dep_rel, target_pos}. Пример: {VERB, nsubj, NOUN} \u2013 найти предложения, где существительное является подлежащим глагола.",
  "5.2. SQL-запрос с двумя алиасами таблицы tokens: t1 (source, pos=source_pos) и t2 (target, pos=target_pos, dep=dep_rel, head_index=t1.index). JOIN через sentences. LIMIT 500.",
  "5.3. Выход: для каждого совпадения \u2013 текст предложения, позиции и текст обоих токенов.",
];
for (const s of alg5) { children.push(para(s, { indent: true })); }

// ===== ПРОИЗВОДИТЕЛЬНОСТЬ =====
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(heading1("Отчёт о производительности модуля"));

children.push(heading2("1. Сводка тестирования"));
children.push(para("Тестирование проводилось с использованием фреймворка pytest. Все тесты используют mock-объекты для Groq API, что обеспечивает детерминированность и скорость.", { indent: true }));
children.push(boldPara("Дата теста: ", "26 марта 2026 г."));
children.push(boldPara("Тестовый модуль: ", "tests/test_simplifier.py"));
children.push(boldPara("Общий статус: ", "PASSED (8 тестов пройдено успешно)"));
children.push(boldPara("Общее время сессии: ", "0.21 сек"));
children.push(boldPara("Платформа: ", "Python 3.13.5, pytest 9.0.2"));

children.push(heading2("2. Детальные результаты тестов"));
children.push(
  makeTable(
    ["\u2116", "Тест", "Описание", "Статус"],
    [
      ["1", "test_fillers_detected", 'Предложение с filler words ("basically", "like") \u2192 обнаружение 2 паразитов', "PASSED"],
      ["2", "test_no_fillers", '"I like apples." \u2192 0 паразитов, hasFillerWords=false', "PASSED"],
      ["3", "test_like_as_verb_not_filler", '"like" как глагол \u2192 НЕ помечен как паразит', "PASSED"],
      ["4", "test_replace_suggestion", '"in order to" \u2192 suggestion: "replace"', "PASSED"],
      ["5", "test_invalid_json_returns_safe_default", "LLM вернул невалидный JSON \u2192 safe fallback", "PASSED"],
      ["6", "test_groq_exception_returns_safe_default", "Groq API timeout \u2192 safe fallback", "PASSED"],
      ["7", "test_extract_json_object_with_extra_text", "JSON обёрнут текстом \u2192 корректное извлечение", "PASSED"],
      ["8", "test_extract_json_object_raises_on_no_json", "Нет JSON \u2192 ValueError", "PASSED"],
    ],
    [500, 2600, 4460, 1100]
  )
);

children.push(heading2("3. Оценка быстродействия"));
children.push(
  makeTable(
    ["Операция", "Типичное время", "Зависимость"],
    [
      ["Загрузка spaCy модели (однократно)", "3\u20135 сек", "Размер модели (~560 MB)"],
      ["NLP-обработка (100 предложений)", "200\u2013500 мс", "CPU, длина текста"],
      ["NLP-обработка (1 предложение)", "5\u201320 мс", "Длина предложения"],
      ["Вычисление сложности (1 предложение)", "< 1 мс", "Количество токенов"],
      ["SQL-запрос (пагинация)", "5\u201315 мс", "Размер БД, индексы"],
      ["Поиск паттернов (SQL JOIN)", "10\u201350 мс", "Количество записей"],
      ["Groq LLM (simplifier)", "1\u20135 сек", "Сетевая задержка"],
      ["Groq LLM (parasites)", "1\u20135 сек", "Сетевая задержка"],
      ["Экспорт JSON/TXT", "50\u2013200 мс", "Размер документа"],
      ["Unit-тесты (8 тестов)", "0.21 сек", "Без сетевых вызовов"],
    ],
    [3500, 2200, 3660]
  )
);

children.push(heading2("4. Реализованные оптимизации"));
const opts = [
  "spaCy загружается один раз при старте приложения (singleton-паттерн)",
  "NLP-обработка выносится в thread pool (run_in_executor) \u2013 не блокирует event loop",
  "Асинхронное подключение к PostgreSQL через AsyncPG",
  "Пагинация для списков предложений (не загружаются все сразу)",
  "CASCADE DELETE на уровне БД (без N+1 запросов при удалении)",
  "Batch INSERT для токенов (bulk_create)",
  "Timeout 10 сек для вызовов Groq API (защита от зависания)",
  "Safe fallback при ошибках LLM (приложение не падает)",
];
for (const o of opts) {
  children.push(
    new Paragraph({
      spacing: { after: 80, line: 360 },
      numbering: { reference: "bullets", level: 0 },
      children: [new TextRun({ text: o, size: 28, font: "Times New Roman" })],
    })
  );
}

children.push(heading2("5. Анализ производительности"));
children.push(
  para(
    "Среднее время полного анализа текста размером ~44 KB (100\u2013150 предложений) составляет 1\u20133 секунды. Основная часть времени уходит на NLP-обработку spaCy. Модель загружается однократно при старте сервера. Использование async FastAPI + thread pool полностью оправдано: NLP выполняется в фоне, не блокируя обработку других запросов.",
    { indent: true }
  )
);
children.push(
  para(
    "LLM-вызовы (Groq) занимают 1\u20135 секунд на запрос, однако они выполняются только по запросу пользователя (кнопка Find parasites или Simplify), а не при загрузке документа, что не влияет на основную производительность.",
    { indent: true }
  )
);

// ===== ВЫВОД =====
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(heading1("Вывод"));
children.push(
  para(
    "В ходе выполнения лабораторной работы было разработано веб-приложение SyntaxLens для автоматического синтаксического анализа текстов на английском языке в соответствии с вариантом 7 (English, TXT).",
    { indent: true }
  )
);
children.push(para("Реализованы все базовые требования задания:", { indent: true }));
const conclusions = [
  "автоматическая токенизация, POS-тегирование и dependency parsing текста;",
  "визуализация синтаксических деревьев (иерархическое дерево и arc-диаграмма);",
  "оценка сложности предложений по 4 метрикам;",
  "сохранение, просмотр, фильтрация и экспорт результатов;",
  "графический веб-интерфейс с системой помощи пользователю.",
];
for (const c of conclusions) {
  children.push(
    new Paragraph({
      spacing: { after: 80, line: 360 },
      numbering: { reference: "bullets", level: 0 },
      children: [new TextRun({ text: c, size: 28, font: "Times New Roman" })],
    })
  );
}
children.push(para("Дополнительно реализованы продвинутые функции с использованием LLM:", { indent: true }));
const extras = [
  "контекстно-зависимое обнаружение слов-паразитов (filler words) с объяснениями;",
  "обнаружение семантических паразитов (плеоназмы, тавтологии, номинализации);",
  "поиск грамматических паттернов по базе данных.",
];
for (const e of extras) {
  children.push(
    new Paragraph({
      spacing: { after: 80, line: 360 },
      numbering: { reference: "bullets", level: 0 },
      children: [new TextRun({ text: e, size: 28, font: "Times New Roman" })],
    })
  );
}
children.push(
  para(
    "При проектировании приложения использованы современные архитектурные подходы: трёхуровневая клиент-серверная архитектура, паттерны Repository, Service Layer, а также разделение на слои (Routers \u2192 Services \u2192 Repositories \u2192 Models). Это обеспечивает модульность, тестируемость и расширяемость.",
    { indent: true }
  )
);
children.push(
  para(
    "Тестирование критического модуля (SimplifierService) покрывает 8 сценариев, включая edge-кейсы обработки ошибок. Все тесты выполняются за 0.21 секунды.",
    { indent: true }
  )
);
children.push(
  para(
    "Таким образом, все требования задания выполнены, а поставленные цели лабораторной работы достигнуты.",
    { indent: true, bold: true }
  )
);

// ===== ПЕРСПЕКТИВЫ =====
children.push(heading1("Перспективы развития"));
children.push(
  para(
    "Несмотря на то что основная функциональность реализована, приложение может быть расширено и усовершенствовано. Возможные направления развития:",
    { indent: true }
  )
);
const prospects = [
  "расширение поддержки форматов: парсеры для RTF, PDF, DOC, DOCX, HTML (python-docx, PyPDF2, beautifulsoup4);",
  "многоязычность: подключение spaCy-моделей для русского (ru_core_news_lg), немецкого, французского языков;",
  "кэширование LLM-ответов в Redis для повторяющихся запросов;",
  "аутентификация пользователей (JWT) для многопользовательского режима;",
  "статистическая панель: распределение POS, частотность лемм, облако слов;",
  "расширение тестов: интеграционные тесты API, E2E-тесты (Playwright);",
  "контейнеризация (Docker Compose: backend + frontend + nginx);",
  "CI/CD через GitHub Actions для автоматического тестирования и сборки.",
];
for (const p of prospects) {
  children.push(
    new Paragraph({
      spacing: { after: 80, line: 360 },
      numbering: { reference: "bullets", level: 0 },
      children: [new TextRun({ text: p, size: 28, font: "Times New Roman" })],
    })
  );
}

// =========== ASSEMBLE ===========
const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: "Times New Roman", size: 28 },
      },
    },
    paragraphStyles: [
      {
        id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, font: "Times New Roman" },
        paragraph: { spacing: { before: 360, after: 200 }, outlineLevel: 0 },
      },
      {
        id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 28, bold: true, font: "Times New Roman" },
        paragraph: { spacing: { before: 280, after: 160 }, outlineLevel: 1 },
      },
      {
        id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: "Times New Roman" },
        paragraph: { spacing: { before: 200, after: 120 }, outlineLevel: 2 },
      },
    ],
  },
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [
          {
            level: 0,
            format: LevelFormat.BULLET,
            text: "\u2022",
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } },
          },
        ],
      },
      {
        reference: "numbers",
        levels: [
          {
            level: 0,
            format: LevelFormat.DECIMAL,
            text: "%1.",
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } },
          },
        ],
      },
      {
        reference: "numbers2",
        levels: [
          {
            level: 0,
            format: LevelFormat.DECIMAL,
            text: "%1.",
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } },
          },
        ],
      },
    ],
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 }, // A4
          margin: { top: 1134, right: 850, bottom: 1134, left: 1701 }, // ГОСТ margins
        },
      },
      headers: {
        default: new Header({
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [
                new TextRun({ children: [PageNumber.CURRENT], size: 20, font: "Times New Roman" }),
              ],
            }),
          ],
        }),
      },
      children,
    },
  ],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(OUT, buffer);
  console.log("Report generated:", OUT);
  console.log("Size:", (buffer.length / 1024).toFixed(1), "KB");
});
