"""
app.py — Gradelytics ML Microservice (Enhanced)
────────────────────────────────────────────────
Start:
    python train_model.py   # first time only
    python app.py
"""

import os
import numpy as np
import joblib
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

MODELS_DIR = "models"
FEATURES   = ["attendance", "assignmentAvg", "midtermScore", "studyHours", "previousGPA", "subjectAvgScore"]

# ── Load trained models ───────────────────────────────────────────────────────

def load_models():
    try:
        score_model = joblib.load(f"{MODELS_DIR}/score_model.pkl")
        pass_model  = joblib.load(f"{MODELS_DIR}/pass_model.pkl")
        scaler      = joblib.load(f"{MODELS_DIR}/scaler.pkl")
        print("ML models loaded successfully")
        return score_model, pass_model, scaler
    except FileNotFoundError:
        print("Models not found. Run: python train_model.py")
        return None, None, None

score_model, pass_model, scaler = load_models()


# ── Recommendation engine ─────────────────────────────────────────────────────

SUBJECT_MAP = {
    "Math":    {"tips": [
        "Work through 10 practice problems daily using past exam papers.",
        "Focus on weak formula areas — create a formula sheet for revision.",
        "Use Khan Academy or YouTube for step-by-step concept walkthroughs.",
    ]},
    "Science": {"tips": [
        "Summarise each topic in one page of notes after every lesson.",
        "Do all past practical questions — lab-based questions are high-yield.",
        "Draw diagrams to reinforce processes like cell division or circuits.",
    ]},
    "English": {"tips": [
        "Read widely — 30 minutes of varied texts daily improves comprehension.",
        "Practise timed essay writing and analyse model answers for structure.",
        "Expand vocabulary with 5 new words per day and use them in sentences.",
    ]},
    "History": {"tips": [
        "Build timelines and mind maps to connect events and causes.",
        "Memorise key dates and turning points using spaced repetition (Anki).",
        "Practise structured essay writing with clear argument and evidence.",
    ]},
    "ICT": {"tips": [
        "Build a small project each week to apply theoretical knowledge.",
        "Practise past programming questions under timed conditions.",
        "Use online platforms like Codecademy or freeCodeCamp for extra practice.",
    ]},
}

def get_recommendations(features: dict, predicted_score: float) -> list:
    recs = []

    feature_health = {
        "attendance":    features.get("attendance", 75),
        "assignments":   features.get("assignmentAvg", 60),
        "midterm":       features.get("midtermScore", 60),
        "study_habits":  min(100, features.get("studyHours", 4) * 12.5),
        "prior_gpa":     features.get("previousGPA", 3.0) * 25,
        "subject_marks": features.get("subjectAvgScore", 60),
    }

    THRESHOLD = 65.0

    # Low attendance
    if feature_health["attendance"] < THRESHOLD:
        recs.append({
            "subject":  "Attendance",
            "tip":      f"Your attendance is {features.get('attendance', 0):.0f}% — aim for 85%+. "
                        "Missing classes creates cumulative knowledge gaps that are hard to recover.",
            "priority": "HIGH" if features.get("attendance", 75) < 50 else "MEDIUM",
        })

    # Weak assignments
    if feature_health["assignments"] < THRESHOLD:
        recs.append({
            "subject":  "Assignment Completion",
            "tip":      "Your assignment average is below target. Complete all tasks on time — "
                        "they are your strongest practice signal for exam readiness.",
            "priority": "HIGH" if features.get("assignmentAvg", 60) < 50 else "MEDIUM",
        })

    # Low study time
    if feature_health["study_habits"] < THRESHOLD:
        recs.append({
            "subject":  "Study Habits",
            "tip":      f"You are studying ~{features.get('studyHours', 2):.1f} hours/day. "
                        "Target at least 4–6 focused hours. Use the Pomodoro technique "
                        "(25-min focus blocks) to study more effectively.",
            "priority": "MEDIUM",
        })

    # Midterm weakness
    if feature_health["midterm"] < THRESHOLD:
        midterm = features.get("midtermScore", 60)
        if midterm < 40:
            weak_subjects = ["Math", "Science"]
        elif midterm < 55:
            weak_subjects = ["English", "History"]
        else:
            weak_subjects = ["ICT"]
        for subj in weak_subjects[:1]:
            recs.append({
                "subject":  subj,
                "tip":      SUBJECT_MAP[subj]["tips"][0],
                "priority": "HIGH" if midterm < 50 else "MEDIUM",
            })

    # ── Subject marks weakness ────────────────────────────────────────────────
    subject_avg = features.get("subjectAvgScore", 60)
    if subject_avg < THRESHOLD:
        recs.append({
            "subject":  "Subject Performance",
            "tip":      f"Your average subject marks are {subject_avg:.0f}%. "
                        "Focus on weaker subjects first — review past papers and "
                        "make concise summary notes for each topic. Consider "
                        "targeted revision for subjects scoring below 50%.",
            "priority": "HIGH" if subject_avg < 45 else "MEDIUM",
        })

    # Subject-specific breakdown tips if individual subjects data provided
    subjects_data = features.get("subjectBreakdown", [])
    for subj_info in subjects_data:
        subj_name = subj_info.get("subject", "")
        subj_marks = subj_info.get("marks", 0)
        if subj_marks < 50:
            # Check if we have a matching tip category
            matched_category = None
            for cat_name in SUBJECT_MAP:
                if cat_name.lower() in subj_name.lower():
                    matched_category = cat_name
                    break
            tip_text = SUBJECT_MAP[matched_category]["tips"][0] if matched_category else (
                f"Your marks in {subj_name} are {subj_marks}%. Dedicate extra study "
                "sessions to this subject. Review fundamentals and attempt practice questions."
            )
            recs.append({
                "subject":  subj_name,
                "tip":      tip_text,
                "priority": "HIGH" if subj_marks < 35 else "MEDIUM",
            })

    # ── New: Lifestyle recommendations ────────────────────────────────────────
    sleep = features.get("sleepHours", 7)
    stress = features.get("stressLevel", 5)
    screen = features.get("screenTime", 3)

    if sleep < 6:
        recs.append({
            "subject":  "Sleep & Recovery",
            "tip":      f"You're averaging only {sleep:.1f} hrs of sleep. Aim for 7–9 hours. "
                        "Poor sleep directly impairs memory consolidation and exam performance.",
            "priority": "HIGH",
        })
    elif sleep < 7:
        recs.append({
            "subject":  "Sleep Quality",
            "tip":      "Try to increase sleep to 7–8 hours. A consistent bedtime routine "
                        "significantly improves focus and retention during study sessions.",
            "priority": "MEDIUM",
        })

    if stress >= 7:
        recs.append({
            "subject":  "Stress Management",
            "tip":      "Your stress level is high. Try 10 minutes of mindfulness or deep breathing "
                        "daily. Break large tasks into small daily goals to reduce anxiety. "
                        "Consider talking to a counsellor if stress persists.",
            "priority": "HIGH" if stress >= 9 else "MEDIUM",
        })
    elif stress >= 5:
        recs.append({
            "subject":  "Wellbeing",
            "tip":      "Moderate stress detected. Regular exercise, social breaks, and "
                        "scheduled study/rest intervals can help maintain balance.",
            "priority": "LOW",
        })

    if screen >= 5:
        recs.append({
            "subject":  "Screen Time",
            "tip":      f"Non-study screen time of {screen:.0f} hrs/day is high. "
                        "Use app timers to limit social media during study hours. "
                        "Replace 30 minutes of screen time with focused reading.",
            "priority": "MEDIUM",
        })

    # Predicted score critical
    if predicted_score < 50:
        recs.append({
            "subject":  "Exam Strategy",
            "tip":      "Prioritise past papers over new content. Identify mark-bearing "
                        "question types and practise them under timed conditions. "
                        "Consider arranging extra sessions with your tutor.",
            "priority": "HIGH",
        })

    # Always return at least one
    if not recs:
        recs.append({
            "subject":  "Maintain Performance",
            "tip":      "You are performing well! Keep consistent with revision schedules, "
                        "attempt challenging extension material, and help peers to reinforce your own understanding.",
            "priority": "LOW",
        })

    return recs[:8]


def compute_subject_weakness_index(subjects_data: list) -> list:
    """
    Rank subjects by weakness (lowest average score first).
    subjects_data: [{"subject": "Math", "marks": 55}, ...]
    """
    ranked = sorted(subjects_data, key=lambda x: x.get("marks", 50))
    return [{"subject": s["subject"], "marks": s.get("marks", 0), "weaknessRank": i+1}
            for i, s in enumerate(ranked)]


# ── Routes ────────────────────────────────────────────────────────────────────

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "OK",
        "service": "Gradelytics ML Service",
        "models_loaded": score_model is not None,
    })


@app.route("/predict", methods=["POST"])
def predict():
    if score_model is None:
        return jsonify({"error": "Models not loaded. Run train_model.py first."}), 503

    data = request.get_json()
    if not data:
        return jsonify({"error": "JSON body required"}), 400

    required = ["attendance", "assignmentAvg", "midtermScore", "studyHours", "previousGPA", "subjectAvgScore"]
    missing  = [f for f in required if f not in data]
    if missing:
        return jsonify({"error": f"Missing fields: {missing}"}), 400

    try:
        X = np.array([[
            float(data["attendance"]),
            float(data["assignmentAvg"]),
            float(data["midtermScore"]),
            float(data["studyHours"]),
            float(data["previousGPA"]),
            float(data["subjectAvgScore"]),
        ]])

        X_scaled = scaler.transform(X)

        predicted_score = float(np.clip(score_model.predict(X_scaled)[0], 0, 100))
        pass_proba      = float(pass_model.predict_proba(X_scaled)[0][1]) * 100

        # Lifestyle adjustment (optional fields)
        lifestyle_penalty = 0
        sleep_hrs   = float(data.get("sleepHours", 7))
        stress_lvl  = float(data.get("stressLevel", 5))
        screen_time = float(data.get("screenTime", 3))

        if sleep_hrs < 6:    lifestyle_penalty += 3
        if stress_lvl >= 8:  lifestyle_penalty += 4
        if screen_time >= 6: lifestyle_penalty += 2

        predicted_score = max(0, predicted_score - lifestyle_penalty)

        # Socio-economic adjustment
        resource_access = float(data.get("resourceAccess", 3))
        study_env       = float(data.get("studyEnvironment", 3))
        if resource_access <= 2: predicted_score = max(0, predicted_score - 2)
        if study_env <= 2:       predicted_score = max(0, predicted_score - 2)

        predicted_score = round(predicted_score, 1)

        # Confidence
        score_certainty = abs(predicted_score - 50) / 50
        confidence      = round(60 + score_certainty * 35)

        # Consistency bonus/penalty
        consistency = float(data.get("consistencyScore", 70))
        if consistency < 50: pass_proba = max(0, pass_proba - 5)
        if consistency > 85: pass_proba = min(100, pass_proba + 5)

        recommendations = get_recommendations(data, predicted_score)

        return jsonify({
            "predictedFinalScore": predicted_score,
            "passProbability":     round(pass_proba, 1),
            "dropoutRisk":         round(max(0, 100 - pass_proba - 10), 1),
            "confidence":          confidence,
            "recommendations":     recommendations,
            "featuresUsed":        {k: data[k] for k in required},
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/analyze", methods=["POST"])
def analyze():
    """
    Analyze a student's academic data and return:
    - trend: Improving / Declining / Stable
    - consistencyScore
    - subjectWeaknessIndex
    """
    data = request.get_json()
    if not data:
        return jsonify({"error": "JSON body required"}), 400

    # Trend from CGPA history
    cgpas = data.get("cgpaHistory", [])
    trend = "Stable"
    if len(cgpas) >= 2:
        diff = cgpas[-1] - cgpas[-2]
        if diff > 0.2:   trend = "Improving"
        elif diff < -0.2: trend = "Declining"

    # Consistency score
    consistency_score = 70
    if len(cgpas) > 1:
        mean     = sum(cgpas) / len(cgpas)
        variance = sum((v - mean) ** 2 for v in cgpas) / len(cgpas)
        consistency_score = max(0, round(100 - variance * 10))

    # Subject weakness index
    subjects = data.get("subjects", [])
    weakness_index = compute_subject_weakness_index(subjects)

    return jsonify({
        "trend":              trend,
        "consistencyScore":   consistency_score,
        "subjectWeaknessIndex": weakness_index,
    })


@app.route("/predict/batch", methods=["POST"])
def predict_batch():
    if score_model is None:
        return jsonify({"error": "Models not loaded"}), 503

    students = request.get_json()
    if not isinstance(students, list):
        return jsonify({"error": "Expected a JSON array of student objects"}), 400

    results = []
    for student in students:
        try:
            X = np.array([[
                float(student.get("attendance", 75)),
                float(student.get("assignmentAvg", 60)),
                float(student.get("midtermScore", 60)),
                float(student.get("studyHours", 4)),
                float(student.get("previousGPA", 3.0)),
                float(student.get("subjectAvgScore", 60)),
            ]])
            X_scaled        = scaler.transform(X)
            predicted_score = float(np.clip(score_model.predict(X_scaled)[0], 0, 100))
            pass_proba      = float(pass_model.predict_proba(X_scaled)[0][1]) * 100
            score_certainty = abs(predicted_score - 50) / 50
            confidence      = round(60 + score_certainty * 35)

            results.append({
                "studentId":           student.get("studentId"),
                "predictedFinalScore": round(predicted_score, 1),
                "passProbability":     round(pass_proba, 1),
                "dropoutRisk":         round(max(0, 100 - pass_proba - 10), 1),
                "confidence":          confidence,
                "recommendations":     get_recommendations(student, predicted_score),
            })
        except Exception as e:
            results.append({"studentId": student.get("studentId"), "error": str(e)})

    return jsonify({"success": True, "count": len(results), "data": results})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    print(f"\nGradelytics ML Service running on port {port}\n")
    app.run(host="0.0.0.0", port=port, debug=True)
