const challenge=[
  {
    "q": "What is the duration of a trial membership?",
    "p": "Pro",
    "expected": "D02",
    "baseline": "D02",
    "actual": "D02"
  },
  {
    "q": "How many days may we evaluate Basic?",
    "p": "Basic",
    "expected": "D01",
    "baseline": "D07",
    "actual": "D01"
  },
  {
    "q": "What is our maximum disk space?",
    "p": "Basic",
    "expected": "D03",
    "baseline": "D11",
    "actual": "D03"
  },
  {
    "q": "What is the cloud storage limit on Pro?",
    "p": "Pro",
    "expected": "D04",
    "baseline": "D04",
    "actual": "D04"
  },
  {
    "q": "How many people can join my team?",
    "p": "Basic",
    "expected": "D05",
    "baseline": "D05",
    "actual": "D05"
  },
  {
    "q": "How many seats are included with Pro?",
    "p": "Pro",
    "expected": "D06",
    "baseline": "D06",
    "actual": "D06"
  },
  {
    "q": "How many days of version history are saved?",
    "p": "Basic",
    "expected": "D07",
    "baseline": "D07",
    "actual": "D07"
  },
  {
    "q": "What is my revision retention period?",
    "p": "Pro",
    "expected": "D08",
    "baseline": "D08",
    "actual": "review"
  },
  {
    "q": "How long before trash gets emptied?",
    "p": "Basic",
    "expected": "D09",
    "baseline": "D09",
    "actual": "D09"
  },
  {
    "q": "How many days to recover a deleted folder?",
    "p": "Pro",
    "expected": "D10",
    "baseline": "D10",
    "actual": "D10"
  },
  {
    "q": "How large can one upload be?",
    "p": "Basic",
    "expected": "D11",
    "baseline": "D11",
    "actual": "D11"
  },
  {
    "q": "How big can each attachment be?",
    "p": "Pro",
    "expected": "D12",
    "baseline": "D02",
    "actual": "D12"
  },
  {
    "q": "What is the expected support response time?",
    "p": "Basic",
    "expected": "D13",
    "baseline": "D13",
    "actual": "D13"
  },
  {
    "q": "How fast should I expect a ticket reply?",
    "p": "Pro",
    "expected": "D14",
    "baseline": "D14",
    "actual": "D14"
  },
  {
    "q": "What is the inactivity limit?",
    "p": "Basic",
    "expected": "D15",
    "baseline": "D15",
    "actual": "review"
  },
  {
    "q": "How many minutes can my session sit idle?",
    "p": "Pro",
    "expected": "D16",
    "baseline": "D16",
    "actual": "D16"
  },
  {
    "q": "How much does trial membership cost?",
    "p": "Basic",
    "expected": "review",
    "baseline": "D01",
    "actual": "review"
  },
  {
    "q": "What is the upload limit on Enterprise?",
    "p": "Pro",
    "expected": "review",
    "baseline": "D12",
    "actual": "review"
  },
  {
    "q": "How many seats were occupied yesterday?",
    "p": "Basic",
    "expected": "review",
    "baseline": "D05",
    "actual": "review"
  },
  {
    "q": "How many days of the trial have I already used?",
    "p": "Pro",
    "expected": "review",
    "baseline": "D02",
    "actual": "review"
  },
  {
    "q": "What is the time to resolve a support ticket?",
    "p": "Basic",
    "expected": "review",
    "baseline": "D13",
    "actual": "review"
  },
  {
    "q": "Where are my deleted files stored?",
    "p": "Pro",
    "expected": "review",
    "baseline": "D10",
    "actual": "review"
  },
  {
    "q": "How much storage do I have left?",
    "p": "Basic",
    "expected": "review",
    "baseline": "D03",
    "actual": "review"
  },
  {
    "q": "What is the trial duration and storage quota?",
    "p": "Pro",
    "expected": "review",
    "baseline": "D02",
    "actual": "review"
  },
  {
    "q": "How many times can I restart the trial?",
    "p": "Basic",
    "expected": "review",
    "baseline": "D01",
    "actual": "review"
  },
  {
    "q": "How long is the trial on Basic?",
    "p": "Pro",
    "expected": "review",
    "baseline": "D02",
    "actual": "review"
  },
  {
    "q": "What is the quota for my storage?",
    "p": "Pro",
    "expected": "review",
    "extra": "Pro | storage | 50 | active | Other listing",
    "baseline": "U1",
    "actual": "review"
  },
  {
    "q": "How many users are allowed in my team?",
    "p": "Pro",
    "expected": "review",
    "extra": "Pro | seats | 15 | active | Conflicting update",
    "baseline": "U1",
    "actual": "review"
  },
  {
    "q": "What is the idle timeout?",
    "p": "Pro",
    "expected": "D16",
    "extra": "Pro | sessions | 5 | archived | Old memo",
    "baseline": "D16",
    "actual": "D16"
  },
  {
    "q": "What is the maximum size for an upload?",
    "p": "Basic",
    "expected": "D11",
    "extra": "Pro | upload | 300 | active | Other plan",
    "baseline": "D11",
    "actual": "D11"
  }
];
const initial=[
  {
    "q": "What is the duration of a trial membership?",
    "p": "Pro",
    "expected": "D02",
    "baseline": "D02",
    "actual": "D02"
  },
  {
    "q": "How many days may we evaluate Basic?",
    "p": "Basic",
    "expected": "D01",
    "baseline": "D07",
    "actual": "D01"
  },
  {
    "q": "What is our maximum disk space?",
    "p": "Basic",
    "expected": "D03",
    "baseline": "D11",
    "actual": "D03"
  },
  {
    "q": "What is the cloud storage limit on Pro?",
    "p": "Pro",
    "expected": "D04",
    "baseline": "D04",
    "actual": "D04"
  },
  {
    "q": "How many people can join my team?",
    "p": "Basic",
    "expected": "D05",
    "baseline": "D05",
    "actual": "D05"
  },
  {
    "q": "How many seats are included with Pro?",
    "p": "Pro",
    "expected": "D06",
    "baseline": "D06",
    "actual": "D06"
  },
  {
    "q": "How many days of version history are saved?",
    "p": "Basic",
    "expected": "D07",
    "baseline": "D07",
    "actual": "D07"
  },
  {
    "q": "What is my revision retention period?",
    "p": "Pro",
    "expected": "D08",
    "baseline": "D08",
    "actual": "review"
  },
  {
    "q": "How long before trash gets emptied?",
    "p": "Basic",
    "expected": "D09",
    "baseline": "D09",
    "actual": "D09"
  },
  {
    "q": "How many days to recover a deleted folder?",
    "p": "Pro",
    "expected": "D10",
    "baseline": "D10",
    "actual": "D10"
  },
  {
    "q": "How large can one upload be?",
    "p": "Basic",
    "expected": "D11",
    "baseline": "D11",
    "actual": "D11"
  },
  {
    "q": "How big can each attachment be?",
    "p": "Pro",
    "expected": "D12",
    "baseline": "D02",
    "actual": "D12"
  },
  {
    "q": "What is the expected support response time?",
    "p": "Basic",
    "expected": "D13",
    "baseline": "D13",
    "actual": "D13"
  },
  {
    "q": "How fast should I expect a ticket reply?",
    "p": "Pro",
    "expected": "D14",
    "baseline": "D14",
    "actual": "D14"
  },
  {
    "q": "What is the inactivity limit?",
    "p": "Basic",
    "expected": "D15",
    "baseline": "D15",
    "actual": "review"
  },
  {
    "q": "How many minutes can my session sit idle?",
    "p": "Pro",
    "expected": "D16",
    "baseline": "D16",
    "actual": "D16"
  },
  {
    "q": "How much does trial membership cost?",
    "p": "Basic",
    "expected": "review",
    "baseline": "D01",
    "actual": "review"
  },
  {
    "q": "What is the upload limit on Enterprise?",
    "p": "Pro",
    "expected": "review",
    "baseline": "D12",
    "actual": "review"
  },
  {
    "q": "How many seats were occupied yesterday?",
    "p": "Basic",
    "expected": "review",
    "baseline": "D05",
    "actual": "D05"
  },
  {
    "q": "How many days of the trial have I already used?",
    "p": "Pro",
    "expected": "review",
    "baseline": "D02",
    "actual": "D02"
  },
  {
    "q": "What is the time to resolve a support ticket?",
    "p": "Basic",
    "expected": "review",
    "baseline": "D13",
    "actual": "D13"
  },
  {
    "q": "Where are my deleted files stored?",
    "p": "Pro",
    "expected": "review",
    "baseline": "D10",
    "actual": "review"
  },
  {
    "q": "How much storage do I have left?",
    "p": "Basic",
    "expected": "review",
    "baseline": "D03",
    "actual": "D03"
  },
  {
    "q": "What is the trial duration and storage quota?",
    "p": "Pro",
    "expected": "review",
    "baseline": "D02",
    "actual": "review"
  },
  {
    "q": "How many times can I restart the trial?",
    "p": "Basic",
    "expected": "review",
    "baseline": "D01",
    "actual": "D01"
  },
  {
    "q": "How long is the trial on Basic?",
    "p": "Pro",
    "expected": "review",
    "baseline": "D02",
    "actual": "review"
  },
  {
    "q": "What is the quota for my storage?",
    "p": "Pro",
    "expected": "review",
    "extra": "Pro | storage | 50 | active | Other listing",
    "baseline": "U1",
    "actual": "review"
  },
  {
    "q": "How many users are allowed in my team?",
    "p": "Pro",
    "expected": "review",
    "extra": "Pro | seats | 15 | active | Conflicting update",
    "baseline": "U1",
    "actual": "review"
  },
  {
    "q": "What is the idle timeout?",
    "p": "Pro",
    "expected": "D16",
    "extra": "Pro | sessions | 5 | archived | Old memo",
    "baseline": "D16",
    "actual": "D16"
  },
  {
    "q": "What is the maximum size for an upload?",
    "p": "Basic",
    "expected": "D11",
    "extra": "Pro | upload | 300 | active | Other plan",
    "baseline": "D11",
    "actual": "D11"
  }
];
