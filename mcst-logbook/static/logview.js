const idText = document.getElementById("id")
const model = document.getElementById("model")
const part = document.getElementById("part")
const cost = document.getElementById("cost")
const date = document.getElementById("date")
const procedure = document.getElementById("procedure")
const extra = document.getElementById("extra-notes")

currentID = sessionStorage.getItem('currentID')

fetch('/api/testlog') //creates a test log
    .then(response => response.json())
    .then(jsonData => {
        idText.textContent = jsonData.repair_id
        model.textContent = jsonData.device_model
        part.textContent = jsonData.part
        cost.textContent = jsonData.repair_price
        date.textContent = jsonData.repair_finish_date
        procedure.textContent = jsonData.repair_procedure
        extra.textContent = jsonData.repair_notes
    })
    .catch(err => console.error('Error loading file:', err))
