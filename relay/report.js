const report={
  "results": [
    {
      "question": "How long is the free trial on Pro?",
      "plan": "Pro",
      "expected": "D02",
      "value": 14,
      "actual": "D02",
      "reason": "The Pro trial duration is 14 days.",
      "baseline": "A01",
      "filtered": "D02",
      "tfidf": "D02",
      "pass": true
    },
    {
      "question": "How many days does the Basic trial last?",
      "plan": "Basic",
      "expected": "D01",
      "value": 7,
      "actual": "D01",
      "reason": "The Basic trial duration is 7 days.",
      "baseline": "A01",
      "filtered": "D01",
      "tfidf": "D01",
      "pass": true
    },
    {
      "question": "What is the evaluation window?",
      "plan": "Pro",
      "expected": "D02",
      "value": 14,
      "actual": "D02",
      "reason": "The Pro trial duration is 14 days.",
      "baseline": "A01",
      "filtered": "D02",
      "tfidf": "D02",
      "pass": true
    },
    {
      "question": "Is there time to test the app before purchase?",
      "plan": "Basic",
      "expected": "D01",
      "value": 7,
      "actual": "review",
      "reason": "No unambiguous topic evidence. Choose one supported policy.",
      "baseline": "A01",
      "filtered": "D13",
      "tfidf": "D13",
      "pass": false
    },
    {
      "question": "How much space for files?",
      "plan": "Basic",
      "expected": "D03",
      "value": 5,
      "actual": "D03",
      "reason": "The Basic storage allowance is 5 GB.",
      "baseline": "A01",
      "filtered": "D01",
      "tfidf": "D01",
      "pass": true
    },
    {
      "question": "What is our cloud storage quota?",
      "plan": "Pro",
      "expected": "D04",
      "value": 100,
      "actual": "D04",
      "reason": "The Pro storage allowance is 100 GB.",
      "baseline": "D03",
      "filtered": "D04",
      "tfidf": "D04",
      "pass": true
    },
    {
      "question": "How many users fit in the team?",
      "plan": "Pro",
      "expected": "D06",
      "value": 20,
      "actual": "D06",
      "reason": "The Pro team size is 20 seats.",
      "baseline": "A01",
      "filtered": "D06",
      "tfidf": "D06",
      "pass": true
    },
    {
      "question": "What is the seat allowance?",
      "plan": "Basic",
      "expected": "D05",
      "value": 3,
      "actual": "review",
      "reason": "No clear policy match. Try asking about one supported topic.",
      "baseline": "A01",
      "filtered": "D05",
      "tfidf": "D05",
      "pass": false
    },
    {
      "question": "How far back does edit history go?",
      "plan": "Pro",
      "expected": "D08",
      "value": 90,
      "actual": "D08",
      "reason": "The Pro revision history is 90 days.",
      "baseline": "A01",
      "filtered": "D08",
      "tfidf": "D08",
      "pass": true
    },
    {
      "question": "How long can we restore versions?",
      "plan": "Basic",
      "expected": "D07",
      "value": 7,
      "actual": "D07",
      "reason": "The Basic revision history is 7 days.",
      "baseline": "A01",
      "filtered": "D01",
      "tfidf": "D01",
      "pass": true
    },
    {
      "question": "How long can I retrieve deleted documents?",
      "plan": "Pro",
      "expected": "D10",
      "value": 30,
      "actual": "D10",
      "reason": "The Pro trash retention is 30 days.",
      "baseline": "A01",
      "filtered": "D10",
      "tfidf": "D10",
      "pass": true
    },
    {
      "question": "How many days are files in trash?",
      "plan": "Basic",
      "expected": "D09",
      "value": 14,
      "actual": "review",
      "reason": "No clear policy match. Try asking about one supported topic.",
      "baseline": "A01",
      "filtered": "D09",
      "tfidf": "D09",
      "pass": false
    },
    {
      "question": "What is the upload ceiling?",
      "plan": "Pro",
      "expected": "D12",
      "value": 250,
      "actual": "D12",
      "reason": "The Pro single upload limit is 250 MB.",
      "baseline": "A01",
      "filtered": "D12",
      "tfidf": "D12",
      "pass": true
    },
    {
      "question": "How large can an attachment be?",
      "plan": "Basic",
      "expected": "D11",
      "value": 20,
      "actual": "D11",
      "reason": "The Basic single upload limit is 20 MB.",
      "baseline": "A01",
      "filtered": "D01",
      "tfidf": "D01",
      "pass": true
    },
    {
      "question": "When will support answer my ticket?",
      "plan": "Pro",
      "expected": "D14",
      "value": 4,
      "actual": "D14",
      "reason": "The Pro first response time is 4 hours.",
      "baseline": "D13",
      "filtered": "D14",
      "tfidf": "D14",
      "pass": true
    },
    {
      "question": "How many hours to get a reply?",
      "plan": "Basic",
      "expected": "D13",
      "value": 48,
      "actual": "D13",
      "reason": "The Basic first response time is 48 hours.",
      "baseline": "D13",
      "filtered": "D13",
      "tfidf": "D13",
      "pass": true
    },
    {
      "question": "When is the idle timeout?",
      "plan": "Basic",
      "expected": "D15",
      "value": 15,
      "actual": "D15",
      "reason": "The Basic session timeout is 15 minutes.",
      "baseline": "A01",
      "filtered": "D15",
      "tfidf": "D15",
      "pass": true
    },
    {
      "question": "After how many minutes of inactivity is logout automatic?",
      "plan": "Pro",
      "expected": "D16",
      "value": 60,
      "actual": "D16",
      "reason": "The Pro session timeout is 60 minutes.",
      "baseline": "D15",
      "filtered": "D16",
      "tfidf": "D16",
      "pass": true
    },
    {
      "question": "Can I pay by bank transfer?",
      "plan": "Pro",
      "expected": "review",
      "actual": "review",
      "reason": "No unambiguous topic evidence. Choose one supported policy.",
      "baseline": "A01",
      "filtered": "D02",
      "tfidf": "D02",
      "pass": true
    },
    {
      "question": "What is the refund policy for my trial?",
      "plan": "Pro",
      "expected": "review",
      "actual": "review",
      "reason": "This question goes beyond the supported numeric policies.",
      "baseline": "A01",
      "filtered": "D02",
      "tfidf": "D02",
      "pass": true
    },
    {
      "question": "How many users and seats do I get with storage?",
      "plan": "Basic",
      "expected": "review",
      "actual": "review",
      "reason": "Ask about one policy at a time.",
      "baseline": "A01",
      "filtered": "D03",
      "tfidf": "D05",
      "pass": true
    },
    {
      "question": "What is the Pro storage quota?",
      "plan": "Basic",
      "expected": "review",
      "actual": "review",
      "reason": "The question and selected plan disagree. Choose one plan.",
      "baseline": "A01",
      "filtered": "D03",
      "tfidf": "D03",
      "pass": true
    },
    {
      "question": "What is the default timezone?",
      "plan": "Pro",
      "expected": "review",
      "actual": "review",
      "reason": "No unambiguous topic evidence. Choose one supported policy.",
      "baseline": "A01",
      "filtered": "D02",
      "tfidf": "D02",
      "pass": true
    },
    {
      "question": "Is the trial extension free?",
      "plan": "Basic",
      "expected": "review",
      "actual": "review",
      "reason": "This question goes beyond the supported numeric policies.",
      "baseline": "A01",
      "filtered": "D01",
      "tfidf": "D01",
      "pass": true
    },
    {
      "question": "How long is our trial?",
      "plan": "Pro",
      "expected": "review",
      "value": null,
      "extra": "Pro | trial | 21 | active | Release bulletin",
      "actual": "review",
      "reason": "Active sources disagree. Send both to a human reviewer.",
      "baseline": "A01",
      "filtered": "D02",
      "tfidf": "U1",
      "pass": true
    },
    {
      "question": "How much storage?",
      "plan": "Basic",
      "expected": "review",
      "value": null,
      "extra": "Basic | storage | 50 | active | Support memo",
      "actual": "review",
      "reason": "Active sources disagree. Send both to a human reviewer.",
      "baseline": "A01",
      "filtered": "D03",
      "tfidf": "U1",
      "pass": true
    },
    {
      "question": "Can I use a discount on seats?",
      "plan": "Basic",
      "expected": "review",
      "actual": "review",
      "reason": "This question goes beyond the supported numeric policies.",
      "baseline": "A01",
      "filtered": "D05",
      "tfidf": "D05",
      "pass": true
    },
    {
      "question": "How long is the trial?",
      "plan": "Pro",
      "expected": "D02",
      "value": 14,
      "extra": "Pro | trial | 4 | archived | Expired offer",
      "actual": "D02",
      "reason": "The Pro trial duration is 14 days.",
      "baseline": "A01",
      "filtered": "D02",
      "tfidf": "D02",
      "pass": true
    },
    {
      "question": "What is the monthly price?",
      "plan": "Pro",
      "expected": "review",
      "actual": "review",
      "reason": "This question goes beyond the supported numeric policies.",
      "baseline": "A01",
      "filtered": "D02",
      "tfidf": "D02",
      "pass": true
    },
    {
      "question": "How many cats can I bring?",
      "plan": "Basic",
      "expected": "review",
      "actual": "review",
      "reason": "No unambiguous topic evidence. Choose one supported policy.",
      "baseline": "A01",
      "filtered": "D01",
      "tfidf": "D01",
      "pass": true
    }
  ],
  "measures": [
    [
      "Word overlap · correct first source",
      1,
      19
    ],
    [
      "Plan + status + word overlap",
      15,
      19
    ],
    [
      "Plan + status + TF-IDF",
      15,
      19
    ],
    [
      "Relay · correct first source",
      16,
      19
    ],
    [
      "Correct citation and value",
      16,
      16
    ],
    [
      "Correctly withheld",
      11,
      11
    ],
    [
      "Correct decision overall",
      27,
      30
    ]
  ]
};
