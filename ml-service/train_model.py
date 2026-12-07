"""
train_model.py - Train & save EduPredict ML models
----------------------------------------------------
Run once before starting the Flask service:
    python train_model.py

Uses the UCI Student Performance dataset features.
If the CSV is not present, synthetic training data is generated
so you can test immediately without downloading anything.
"""

import numpy as np
import pandas as pd
import joblib
import os
from sklearn.ensemble import GradientBoostingRegressor, GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error, accuracy_score, f1_score, precision_score, recall_score

MODELS_DIR = "models"
os.makedirs(MODELS_DIR, exist_ok=True)

# -- 1. Load or generate training data ----------------------------------------

def load_or_generate_data(csv_path="student-mat.csv"):
    """
    Attempt to load the real UCI Student Performance dataset.
    If not found, generate 1,000 realistic synthetic records.

    Real dataset download:
      https://archive.ics.uci.edu/ml/datasets/Student+Performance
    Unzip and place student-mat.csv in the ml-service/ folder.
    """
    if os.path.exists(csv_path):
        print("Loading UCI Student Performance dataset...")
        df = pd.read_csv(csv_path, sep=";")

        # Map UCI columns → our feature names
        data = pd.DataFrame({
            "attendance":       (df["absences"].max() - df["absences"]) / df["absences"].max() * 100,
            "assignmentAvg":    df["G1"] * 5,            # G1 = first period grade (0-20) → scale to 100
            "midtermScore":     df["G2"] * 5,            # G2 = second period grade → scale to 100
            "studyHours":       df["studytime"] * 2,      # 1–4 category → hours approx
            "previousGPA":      df["G1"] / 5,            # rough GPA approximation 0-4
            "subjectAvgScore":  (df["G1"] + df["G2"]) / 2 * 5,  # average of period grades → semester subject avg
            "finalScore":       df["G3"] * 5,            # G3 = final grade → scale to 100
        })
        return data

    else:
        print("[!] Dataset not found - generating 1,000 synthetic records for training...")
        np.random.seed(42)
        n = 1000

        attendance       = np.clip(np.random.normal(78, 15, n), 0, 100)
        study_hours      = np.clip(np.random.normal(4,  2,  n), 0, 12)
        prev_gpa         = np.clip(np.random.normal(2.8, 0.7, n), 0, 4)
        assignment_avg   = np.clip(np.random.normal(68, 18, n), 0, 100)
        midterm_score    = np.clip(np.random.normal(65, 20, n), 0, 100)
        # Subject marks avg — correlated with midterm and assignments
        subject_avg_score = np.clip(
            0.5 * midterm_score + 0.3 * assignment_avg + 0.2 * prev_gpa * 25 + np.random.normal(0, 8, n),
            0, 100
        )

        # Final score is a weighted function of inputs + small noise
        final_score = (
            0.15 * attendance +
            0.15 * assignment_avg +
            0.15 * midterm_score +
            0.10 * prev_gpa * 25 +
            0.10 * study_hours * 5 +
            0.35 * subject_avg_score +   # subject marks are the strongest predictor
            np.random.normal(0, 5, n)
        )
        final_score = np.clip(final_score, 0, 100)

        return pd.DataFrame({
            "attendance":       attendance,
            "assignmentAvg":    assignment_avg,
            "midtermScore":     midterm_score,
            "studyHours":       study_hours,
            "previousGPA":      prev_gpa,
            "subjectAvgScore":  subject_avg_score,
            "finalScore":       final_score,
        })


# -- 2. Feature engineering ----------------------------------------------------

FEATURES = ["attendance", "assignmentAvg", "midtermScore", "studyHours", "previousGPA", "subjectAvgScore"]

def prepare_features(df):
    X = df[FEATURES].copy()
    y_score = df["finalScore"]
    y_pass  = (df["finalScore"] >= 50).astype(int)
    return X, y_score, y_pass


# -- 3. Train models -----------------------------------------------------------

def train():
    df = load_or_generate_data()
    X, y_score, y_pass = prepare_features(df)

    X_train, X_test, ys_train, ys_test, yp_train, yp_test = train_test_split(
        X, y_score, y_pass, test_size=0.2, random_state=42
    )

    # Scale features
    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s  = scaler.transform(X_test)

    # -- Score regression model ----------------
    print("\nTraining score regression model (GradientBoosting)...")
    score_model = GradientBoostingRegressor(
        n_estimators=200, learning_rate=0.05,
        max_depth=4, random_state=42
    )
    score_model.fit(X_train_s, ys_train)
    preds_score = score_model.predict(X_test_s)
    mae = mean_absolute_error(ys_test, preds_score)
    print(f"   Score model MAE: {mae:.2f} points")

    # -- Pass/fail classifier ------------------
    print("Training pass/fail classifier...")
    pass_model = GradientBoostingClassifier(
        n_estimators=200, learning_rate=0.05,
        max_depth=4, random_state=42
    )
    pass_model.fit(X_train_s, yp_train)
    
    yp_pred = pass_model.predict(X_test_s)
    acc = accuracy_score(yp_test, yp_pred)
    f1 = f1_score(yp_test, yp_pred)
    prec = precision_score(yp_test, yp_pred)
    rec = recall_score(yp_test, yp_pred)
    
    print(f"   Pass/fail accuracy: {acc*100:.1f}%")
    print(f"   Pass/fail F1-Score: {f1:.3f}")
    print(f"   Pass/fail Precision: {prec:.3f}")
    print(f"   Pass/fail Recall: {rec:.3f}")

    # -- Feature importance (for recommendations) --
    feature_importance = dict(zip(FEATURES, score_model.feature_importances_))
    print(f"\nFeature importances: {feature_importance}")

    # -- Save artifacts ------------------------
    joblib.dump(score_model, f"{MODELS_DIR}/score_model.pkl")
    joblib.dump(pass_model,  f"{MODELS_DIR}/pass_model.pkl")
    joblib.dump(scaler,      f"{MODELS_DIR}/scaler.pkl")
    print(f"\nModels saved to ./{MODELS_DIR}/")
    print("Ready - run: python app.py\n")


if __name__ == "__main__":
    train()
