from fastapi import FastAPI, Request, Form
from fastapi.templating import Jinja2Templates
import numpy as np
import pickle

app = FastAPI()
templates = Jinja2Templates(directory="templates")

with open("RF_modal.pkl", "rb") as f:

    model = pickle.load(f)

@app.get("/")
def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request, "prediction": None})
@app.get("/page")
def page(request: Request):
    return templates.TemplateResponse("page.html", {"request": request})

@app.post("/predict")
def predict(
    request: Request,
    age: float = Form(...),
    sex: int = Form(...),
    weight: float = Form(...),
    bmi: float = Form(...),
    hereditary_diseases: int = Form(...),
    no_of_dependents: int = Form(...),
    smoker: int = Form(...),
    bloodpressure: float = Form(...),
    diabetes: int = Form(...),
    regular_ex: int = Form(...),
    job_title: str = Form(...),
    region: str = Form(...)
):
    try:
        # Convert all inputs to numeric array (handle categorical encoding if needed)
        x = np.array([age, sex, weight, bmi, hereditary_diseases,
                      no_of_dependents, smoker, bloodpressure, diabetes,
                      regular_ex,job_title,region]).reshape(1, -1)
        print(x)
        y_pred = model.predict(x)
        print(y_pred)
        result = f"Predicted Output: {int(round(y_pred[0]))}"
    except Exception as e:
        result = f"Error: {str(e)}"
    return templates.TemplateResponse("page.html", {"request": request, "prediction": result})
