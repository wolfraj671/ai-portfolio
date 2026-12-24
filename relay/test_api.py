import unittest
from fastapi.testclient import TestClient
from api import app

class Checks(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def send(self, q="How long is the trial?", plan="Pro", extra=""):
        return self.client.post("/answer", json=dict(question=q,plan=plan,extra=extra))

    def test_archive(self):
        data = self.send("How long is the free trial on Pro?").json()
        self.assertEqual(data["baseline"][0]["id"], "A01")
        self.assertEqual(data["refs"][0]["id"], "D02")
        self.assertEqual(data["refs"][0]["value"], 14)

    def test_plan(self):
        self.assertEqual(self.send(plan="Basic").json()["refs"][0]["value"], 7)
        self.assertEqual(self.send("How long is the Basic trial?").json()["status"],"review")

    def test_out_of_scope(self):
        self.assertEqual(self.send("Can I pay by bank transfer?").json()["status"], "review")

    def test_conflict(self):
        data = self.send(extra="Pro | trial | 21 | active | Pricing").json()
        self.assertEqual(data["status"],"review")
        self.assertEqual(len(data["refs"]),2)
        self.assertEqual(self.send().json()["status"],"answer")

    def test_invalid(self):
        for response in [self.send(" "),self.send(plan="Other"),self.send(extra="malformed"),
                         self.send(extra="Pro | trial | -1 | active | Bad"),self.send("x"*301)]:
            self.assertEqual(response.status_code,422)

    def test_archive_override(self):
        data = self.send(extra="Pro | trial | 99 | archived | Expired").json()
        self.assertEqual(data["refs"][0]["value"],14)

    def test_topic_is_not_an_answer(self):
        for question in ("Do you sell trial data?", "How long is trial on premium?", "Can I change my trial?"):
            self.assertEqual(self.send(question).json()["status"],"review")

    def test_usage_is_not_an_allowance(self):
        for question in ("How much storage do I have left?", "How many seats are occupied?", "What is my ticket resolution time?"):
            self.assertEqual(self.send(question).json()["status"],"review")
