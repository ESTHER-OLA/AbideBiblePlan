const BOOKS =
  "Genesis,Exodus,Leviticus,Numbers,Deuteronomy,Joshua,Judges,Ruth,1 Samuel,2 Samuel,1 Kings,2 Kings,1 Chronicles,2 Chronicles,Ezra,Nehemiah,Esther,Job,Psalm,Proverbs,Ecclesiastes,Song of Solomon,Isaiah,Jeremiah,Lamentations,Ezekiel,Daniel,Hosea,Joel,Amos,Obadiah,Jonah,Micah,Nahum,Habakkuk,Zephaniah,Haggai,Zechariah,Malachi,Matthew,Mark,Luke,John,Acts,Romans,1 Corinthians,2 Corinthians,Galatians,Ephesians,Philippians,Colossians,1 Thessalonians,2 Thessalonians,1 Timothy,2 Timothy,Titus,Philemon,Hebrews,James,1 Peter,2 Peter,1 John,2 John,3 John,Jude,Revelation".split(
    ",",
  );

// [month, theme, question, why, growth, readings, memory verses]
const RAW = [
  [
    "January",
    "Knowing God",
    "Who is the God I serve?",
    "Meet God as Creator, covenant keeper and King, and Jesus as the Word.",
    "A clearer view of God’s identity, greatness, holiness and faithfulness.",
    "Genesis 1-10;Exodus 3,15,19,33-34;Deuteronomy 7,10;1 Samuel 2;2 Samuel 7;1 Kings 8;Job 38-42;Psalm 90,103,145;Isaiah 40;John 1;Romans 11",
    "Genesis 1:1;Exodus 34:6;Psalm 145:3;Isaiah 40:28;John 1:14;Romans 11:33",
  ],
  [
    "February",
    "Faith and Trust",
    "Do I truly trust God?",
    "People who believed God’s promises through waiting and hardship.",
    "Confidence in God’s promises and patience when the outcome is unseen.",
    "Genesis 12,15,17,22,26,28,32;Exodus 14;Numbers 13-14;Deuteronomy 8;Joshua 1,3,6;1 Samuel 17;1 Kings 17-18;2 Chronicles 20;Psalm 16,27,37,46,56,62,91,121;Isaiah 41;Mark 4",
    "Proverbs 3:5;Psalm 56:3;Isaiah 41:10;Psalm 46:1;Hebrews 11:1",
  ],
  [
    "March",
    "Obedience and Surrender",
    "Am I willing to obey God even when it is difficult?",
    "God’s instructions, examples of obedience and Jesus’ teaching on surrender.",
    "Practising God’s Word through daily choices.",
    "Genesis 22;Exodus 19-20;Leviticus 19;Numbers 20;Deuteronomy 6,10,30;Joshua 24;Judges 6;1 Samuel 15;1 Kings 18;2 Kings 5;Psalm 1,15,19,119;Isaiah 1;Jeremiah 7;Micah 6;Matthew 5-7;Luke 6;John 14-15;Romans 6,12;James 1-2,4",
    "James 1:22;John 14:15;1 Samuel 15:22;Micah 6:8;Romans 12:1",
  ],
  [
    "April",
    "Prayer and Intimacy",
    "Am I building a relationship with God or merely asking Him for things?",
    "The prayers of Abraham, Moses, Hannah, David, Daniel and Jesus.",
    "Sincere, consistent prayer that goes beyond asking.",
    "Genesis 18;Exodus 32;1 Samuel 1-2;2 Samuel 7;1 Kings 8;2 Kings 19;2 Chronicles 7;Nehemiah 1;Job 42;Psalm 5,17,27,42,51,55,63,86,91,100;Daniel 6;Jonah 2;Habakkuk 3;Matthew 6;Mark 1;Luke 11;John 17;Acts 4;Romans 8;Philippians 4",
    "Philippians 4:6;Matthew 6:6;Psalm 63:1;1 Thessalonians 5:17;Jeremiah 33:3",
  ],
  [
    "May",
    "Wisdom and Discernment",
    "Am I living by God’s wisdom or my own understanding?",
    "Practical wisdom, life’s priorities and the limits of human understanding.",
    "Seeking God’s wisdom before making decisions.",
    "1 Kings 3-4;Job 28;Psalm 19,37,49,90,111,112,119,127,128;Proverbs 1-9;Ecclesiastes 1-3,7,12;Isaiah 5;Jeremiah 9;Daniel 2;Matthew 7;Luke 14",
    "James 1:5;Proverbs 9:10;Psalm 90:12;Proverbs 3:6;Psalm 119:105",
  ],
  [
    "June",
    "Love and Forgiveness",
    "Does the way I treat people reflect Christ?",
    "Family conflict and reconciliation, loyalty, and Christ’s teaching on love.",
    "Forgiving sincerely and showing love through actions.",
    "Genesis 29,33,45,50;Ruth 1-4;1 Samuel 20;2 Samuel 9;Psalm 15,34,133;Proverbs 10,15,17,18;Matthew 5,18,22;Luke 10,15;John 13,15;Romans 12-13;1 Corinthians 13;Ephesians 4;Colossians 3;1 John 4",
    "John 13:34;Ephesians 4:32;1 John 4:19;Proverbs 15:1;Colossians 3:13",
  ],
  [
    "July",
    "Holiness and Character",
    "Is my character becoming more like Christ?",
    "Integrity and temptation, holiness, and apostolic teaching on righteous living.",
    "Character, thoughts and conduct shaped by the Holy Spirit.",
    "Genesis 39;Exodus 20;Leviticus 11,19-20;Deuteronomy 5;1 Samuel 16;2 Samuel 11;1 Kings 19;Psalm 24,51,101,139;Proverbs 4,16;Isaiah 6;Daniel 1;Matthew 5;Romans 6,8,13;1 Corinthians 6;Galatians 5;Ephesians 5;Philippians 2;Colossians 3;1 Thessalonians 4;1 Timothy 4;Titus 2;Hebrews 12;1 Peter 1",
    "Psalm 51:10;Galatians 5:22;1 Peter 1:16;Proverbs 4:23;Hebrews 12:14",
  ],
  [
    "August",
    "Purpose and Service",
    "Am I living intentionally for God’s purpose?",
    "Callings from Abraham to the early church.",
    "Seeing responsibilities and gifts, and serving beyond the pulpit.",
    "Genesis 12;Exodus 3-4;Joshua 1;Judges 4;1 Samuel 3;2 Samuel 7;1 Kings 19;Nehemiah 2,4,6;Esther 4;Isaiah 6,49;Jeremiah 1;Ezekiel 2;Jonah 1,3;Matthew 4,9,10;Luke 4-5;John 15;Acts 9,13,16,20;Romans 12;1 Corinthians 12;1 Peter 4",
    "Ephesians 2:10;1 Peter 4:10;Jeremiah 1:5;Matthew 5:16;Colossians 3:23",
  ],
  [
    "September",
    "Spiritual Warfare",
    "How do I stand firm when my faith is tested?",
    "Opposition and courage, Jesus’ victory over temptation and Paul’s armour of God.",
    "Discipline, discernment and standing firm in Christ.",
    "Genesis 3;Exodus 17;Joshua 6;Judges 7;1 Samuel 17;2 Chronicles 20;Psalm 18,27,46,91,144;Isaiah 54;Daniel 3,6,10;Zechariah 4;Matthew 4;Mark 5;Luke 22;John 16;Romans 8;1 Corinthians 10;2 Corinthians 10;Ephesians 6;2 Thessalonians 3;James 4;1 Peter 5;1 John 4;Revelation 12;Hebrews 2",
    "Ephesians 6:11;James 4:7;1 Corinthians 10:13;John 16:33;Romans 8:37",
  ],
  [
    "October",
    "Grace and Salvation",
    "Do I understand what Christ has done for me?",
    "The life, death and resurrection of Jesus, and what they mean.",
    "Gratitude for salvation by grace.",
    "Isaiah 53;Psalm 22;Matthew 1,9,20,26-28;Mark 2,10,15-16;Luke 7,15,18-19,23-24;John 3,10-11,19-20;Acts 2;Romans 3,5,8,10;Ephesians 2;Titus 3;1 Peter 2",
    "Ephesians 2:8;John 3:16;Romans 5:8;Isaiah 53:5;Titus 3:5",
  ],
  [
    "November",
    "Maturity and Fruitfulness",
    "What evidence of spiritual growth is visible in my life?",
    "The early church, the fruit of the Spirit and growth in Christ.",
    "Consistency and visible fruit in the Christian walk.",
    "John 15;Acts 2;Romans 5,12;1 Corinthians 3,12-13;2 Corinthians 3-4;Galatians 5-6;Ephesians 4-5;Philippians 1-4;Colossians 1-4;1 Thessalonians 1,4-5;2 Thessalonians 1;1 Timothy 4,6;2 Timothy 2-3;James 1",
    "John 15:5;Galatians 6:9;2 Peter 3:18;Philippians 1:6;Colossians 2:6",
  ],
  [
    "December",
    "Eternity and the Kingdom",
    "Am I living in a way that honours God beyond this present life?",
    "God’s eternal kingdom, Christ’s return and the new creation.",
    "Faithfulness and hope with eternity in view.",
    "Daniel 7,12;Isaiah 65-66;Matthew 13,24-25;Luke 17,21;John 14;Acts 1;1 Corinthians 15;2 Corinthians 5;1 Thessalonians 4;2 Thessalonians 1;Hebrews 11-13;1 Peter 1;2 Peter 3;1 John 2-3;Jude 1;Revelation 1-8",
    "John 14:3;Matthew 6:33;Colossians 3:2;Revelation 21:4;2 Peter 3:13",
  ],
];
const ref = (s) => {
  const [, b, c, v] = s.match(/^(.+) (\d+):(\d+)$/);
  return { label: s, book: BOOKS.indexOf(b) + 1, ch: +c, v: +v };
};
export const MONTHS = RAW.map(
  ([name, theme, question, why, growth, readings, memory], m) => {
    const days = readings.split(";").flatMap((group) => {
      const [, b, list] = group.match(/^(.+?) ([\d,-]+)$/);
      return list.split(",").flatMap((part) => {
        const [from, to = from] = part.split("-").map(Number);
        return Array.from({ length: to - from + 1 }, (_, i) => ({
          book: BOOKS.indexOf(b) + 1,
          ch: from + i,
          label: `${b} ${from + i}`,
        }));
      });
    });
    const verses = memory.split(";").map(ref);
    return {
      m,
      name,
      theme,
      question,
      why,
      growth,
      days: days.map((d, i) => ({
        ...d,
        day: i + 1,
        key: `${m + 1}-${i + 1}`,
        memory: verses[i % verses.length],
      })),
    };
  },
);
export const TOTAL = 365;
