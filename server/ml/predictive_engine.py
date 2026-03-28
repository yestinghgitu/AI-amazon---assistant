import sys
import pandas as pd
import numpy as np
import json
import os
from sklearn.ensemble import IsolationForest
from statsmodels.tsa.holtwinters import ExponentialSmoothing
import warnings

warnings.filterwarnings("ignore")

def analyze_csv(file_path, dataset_type):
    try:
        # 1. Load Data
        # Detect delimiter
        with open(file_path, 'r', encoding='utf-8') as f:
            first_line = f.readline()
            delimiters = [',', ';', '\t', '|']
            delimiter = ','
            max_count = 0
            for d in delimiters:
                count = first_line.count(d)
                if count > max_count:
                    max_count = count
                    delimiter = d
        
        df = pd.read_csv(file_path, delimiter=delimiter)
        
        if df.empty:
            return {"error": "CSV is empty"}

        # 2. Data Cleaning & Schema Inference
        # Try to find date and revenue columns
        date_col = None
        rev_col = None
        
        date_keywords = ['date', 'time', 'month', 'year', 'created']
        rev_keywords = ['revenue', 'sales', 'amount', 'price', 'total', 'cost']
        
        for col in df.columns:
            lower_col = col.lower()
            if any(k in lower_col for k in date_keywords) and not date_col:
                date_col = col
            if any(k in lower_col for k in rev_keywords) and not rev_col:
                rev_col = col
                
        if not date_col or not rev_col:
            # Fallback for generic datasets
            if not date_col and len(df.columns) > 0: date_col = df.columns[0]
            if not rev_col and len(df.columns) > 1: rev_col = df.columns[1]
            elif not rev_col: rev_col = df.columns[0]

        # Clean numeric data
        df[rev_col] = pd.to_numeric(df[rev_col].astype(str).str.replace(r'[^0-9.-]', '', regex=True), errors='coerce').fillna(0)
        
        # Parse Dates
        df[date_col] = pd.to_datetime(df[date_col], errors='coerce')
        df = df.dropna(subset=[date_col])
        df = df.sort_values(by=date_col)

        # Resample to Monthly for forecasting
        monthly_df = df.set_index(date_col).resample('MS')[rev_col].sum().reset_index()
        
        # 3. Anomaly Detection (Isolation Forest)
        # We'll use the original daily/row data or aggregated? Let's use monthly for trend anomalies.
        if len(monthly_df) > 5:
            model = IsolationForest(contamination=0.1, random_state=42)
            monthly_df['anomaly'] = model.fit_predict(monthly_df[[rev_col]])
            anomalies = monthly_df[monthly_df['anomaly'] == -1].copy()
            anomalies['date_str'] = anomalies[date_col].dt.strftime('%b %Y')
            anomaly_list = anomalies[['date_str', rev_col]].to_dict('records')
        else:
            anomaly_list = []

        # 4. Forecasting (Holt-Winters / Exponential Smoothing)
        forecast_list = []
        if len(monthly_df) >= 3:
            try:
                # Fit model
                model = ExponentialSmoothing(monthly_df[rev_col], seasonal_periods=12, trend='add', seasonal='add' if len(monthly_df) > 24 else None).fit()
                forecast = model.forecast(6)
                
                last_date = monthly_df[date_col].iloc[-1]
                for i, val in enumerate(forecast):
                    next_date = last_date + pd.DateOffset(months=i+1)
                    forecast_list.append({
                        "month": next_date.strftime('%b'),
                        "year": next_date.year,
                        "revenue": max(0, round(val, 2)),
                        "isForecast": True
                    })
            except Exception as e:
                # Fallback simple linear growth
                last_rev = monthly_df[rev_col].iloc[-1]
                for i in range(1, 7):
                    forecast_list.append({
                        "month": (monthly_df[date_col].iloc[-1] + pd.DateOffset(months=i)).strftime('%b'),
                        "revenue": round(last_rev * (1 + 0.05 * i), 2),
                        "isForecast": True
                    })
        
        # 5. Insights Generation
        insights = []
        if len(monthly_df) > 1:
            growth = ((monthly_df[rev_col].iloc[-1] - monthly_df[rev_col].iloc[0]) / (monthly_df[rev_col].iloc[0] or 1)) * 100
            trend = "upward" if growth > 0 else "downward"
            insights.append(f"Detected an overall {trend} revenue trend of {abs(growth):.1f}% over the dataset period.")
            
        if anomaly_list:
            insights.append(f"Intel-Anomaly detected {len(anomaly_list)} unusual revenue fluctuations requiring attention.")
        else:
            insights.append("Revenue patterns appear stable with no major statistical anomalies detected.")
            
        if forecast_list:
            expected_rev = sum(f['revenue'] for f in forecast_list)
            insights.append(f"AI models predict a total revenue of ${expected_rev:,.2f} over the next 6 months.")

        # 6. Final Results
        historical = []
        for _, row in monthly_df.iterrows():
            historical.append({
                "month": row[date_col].strftime('%b'),
                "year": row[date_col].year,
                "revenue": round(row[rev_col], 2)
            })

        result = {
            "classification": f"{dataset_type.capitalize()} Analysis",
            "insights": insights,
            "historical": historical,
            "forecast": forecast_list,
            "anomalies": anomaly_list,
            "summary": {
                "total_revenue": float(df[rev_col].sum()),
                "avg_monthly": float(monthly_df[rev_col].mean()) if not monthly_df.empty else 0.0,
                "data_points": int(len(df))
            }
        }
        return result

    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Missing arguments"}))
        sys.exit(1)
        
    file_path = sys.argv[1]
    dataset_type = sys.argv[2]
    
    result = analyze_csv(file_path, dataset_type)
    print(json.dumps(result))
