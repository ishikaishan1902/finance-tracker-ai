from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return jsonify({ 'message': '✅ ML Server Running' })

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json['monthly_totals']
        df = pd.DataFrame(data)
        X = np.arange(len(df)).reshape(-1, 1)
        y = df['expense'].values
        model = LinearRegression().fit(X, y)
        next_month = model.predict([[len(df)]])[0]
        return jsonify({ 'predicted_expense': round(float(next_month), 2) })
    except Exception as e:
        return jsonify({ 'error': str(e) }), 500

@app.route('/insights', methods=['POST'])
def insights():
    try:
        transactions = request.json['transactions']
        df = pd.DataFrame(transactions)
        expenses = df[df['type'] == 'expense']
        top_category = expenses.groupby('category')['amount'].sum().idxmax()
        avg_spend = expenses['amount'].mean()
        total = expenses['amount'].sum()
        suggestions = []
        if avg_spend > 100:
            suggestions.append('Consider reducing high-value purchases')
        if total > 2000:
            suggestions.append('Monthly spending is high — review subscriptions')
        suggestions.append('Set aside 20% of income for savings')
        return jsonify({
            'top_category': top_category,
            'avg_transaction': round(float(avg_spend), 2),
            'total_expenses': round(float(total), 2),
            'suggestions': suggestions
        })
    except Exception as e:
        return jsonify({ 'error': str(e) }), 500

if __name__ == '__main__':
    app.run(port=5001, debug=True)