// const fs = require('fs'); you apparently need node.js for this
const contentHolder = document.getElementById("contentHolder")
currentLog = 0;

class LogEntry { //for making new logs
    constructor(model, part, cost, person, date, procedure, extra) {
        this.model = model
        this.part = part
        this.cost = cost
        this.person = person
        this.date = date
        this.procedure = procedure
        this.extra = extra
    }
}

class Log { // for pre-existing logs
    constructor(data) {
        this.id = data.repair_id;
        this.model = data.device_model;
        this.part = data.part;
        this.cost = data.repair_price;
        this.person = data.repair_tech;
        this.date = data.repair_finish_date;
        this.procedure = data.repair_procedure;
        this.extra = data.repair_notes;
    }
}

class miniLog { //creates a visible mini display of a log, which when expanded goes to a separate webpage
    constructor(data) {
        this.id = data.repair_id;
        this.model = "Subject Device Model: " + data.device_model;
        this.part = "Primary Repair Issue: " + data.part;
        this.cost = "Cumulative Repair Cost: $" + data.repair_price;
        this.date = "Date of Repair Finish: " + data.repair_finish_date;
    }
    showLog() {
	const horizRule = document.createElement("hr")
        const logContainer = document.createElement('div')
        
        logContainer.setAttribute('align', 'right')

        const idText = this.quickH3(this.id, logContainer)
        const modelText = this.quickH3(this.model, logContainer)
        const partText = this.quickH3(this.part, logContainer)
        const costText = this.quickH3(this.cost, logContainer)
        const dateText = this.quickH3(this.date, logContainer)

        const expandButton = document.createElement('button')

        expandButton.textContent = "expand"

        expandButton.addEventListener("click", () => {
            currentLog = this.id
            sessionStorage.setItem('currentID', currentLog)
            window.location.assign("logview.html")
        })

        logContainer.appendChild(expandButton)
        contentHolder.appendChild(logContainer)
    }
    quickH3(text, parent) {
        const propertyText = document.createElement('h3')

        propertyText.textContent = text

        parent.appendChild(propertyText)
        return propertyText
    }
}

const createButton = document.getElementById("createNew")
makingLog = false
inputAmount = 8

//inputDiv creates the elements in the sub container
function inputDiv(text, type, parent) {
    const textElement = document.createElement('h3')
    const input = document.createElement('input')

    textElement.textContent = text
    input.type = type

    parent.appendChild(textElement)
    parent.appendChild(input)

    return textElement
}

//input property assembles both subDiv and inputDiv to create the sub container for storing a certain value in the log
function inputProperty(text, type, parentContainer, required = "true") {
    const container = document.createElement('div')
    // container.className = "input-row"
    container.dataset.required = required
    const inputElement = inputDiv(text, type, container)
    parentContainer.appendChild(container)
    if (required === "true") {
        inputElement.textContent = inputElement.textContent + "*" 
        // star.className = "required"
    }
    return container //returns the container to a variable
}

//initLog creates the log
function initLog() {
    makingLog = true //so you can't log more than one at a time
    validPw = false
    invalid = false

    const container = document.createElement('div')

    // container.className = "log-input-container"

    const titleContainer = inputProperty("Model ", 'text', container)
    const partContainer = inputProperty("Part repaired", 'text', container)
    const costContainer = inputProperty("Cost", 'text', container)
    const personContainer = inputProperty("Who repaired it", 'text', container)
    const dateContainer = inputProperty("Date of log", 'date', container)
    const procedureContainer = inputProperty("Procedure", 'text', container, required = "false")
    const extraContainer = inputProperty("Extra Notes", 'text', container, required = "false")
    const passwordContainer = inputProperty("Password", 'text', container) //NOT FUNCTIONAL RIGHT NOW
    
    const containers = [titleContainer, partContainer, costContainer, personContainer, dateContainer, procedureContainer, extraContainer, passwordContainer]

    const finishButton = document.createElement('button')
    finishButton.textContent = "Finish"
    container.appendChild(finishButton)
    contentHolder.prepend(container)

    finishButton.addEventListener("click", () => { //checks if all boxes that require input are filled and adds the values into the logs.json files
        let hasInvalid = false;
        inputs = []

        for (let i = 0; i < inputAmount; i++) {
            const input = containers[i].querySelector("input")
            const required = containers[i].dataset.required === "true"
            inputs[i] = input.value //has ALL the values for each of the properties of the log
            // input.classList.remove("invalid");

            if (required && input.value.trim() === "") {
                hasInvalid = true
                // input.classList.add("invalid")
            }
        }

        if (hasInvalid) {
            alert("invalid entry, please enter information in required boxes");
        } else {
            newLog = new LogEntry(inputs[0], inputs[1], inputs[2], inputs[3], inputs[4], inputs[5], inputs[6])
		postData(inputs[0], inputs[1], inputs[2], inputs[3], document.querySelector('input[type="date"]').value, inputs[5], inputs[6], inputs[7]);
		console.log(inputs[0], inputs[1], inputs[2], inputs[3], document.querySelector('input[type="date"]').value, inputs[5], inputs[6], inputs[7]);
            contentHolder.removeChild(container)
            makingLog = false;
	}
    });
}

function postData(model, part, cost, tech, date, proc, extra, pw) {
	fetch('/api/write', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ model, part, cost, tech, date, proc, extra, pw })
	});
	console.log(JSON.stringify({ model, part, cost, tech, date, proc, extra, pw }));
}

createButton.addEventListener("click", () => {
    if (!makingLog) {
        newLog = initLog()
    }
})

function loadLogs() {
    fetch('/api/logs') //creates a test log
    .then(response => response.json())
    .then(jsonData => {
	jsonData.forEach((e) => {
		log = new miniLog(e);
		log.showLog();
    })})
    .catch(err => console.error('Error loading file:', err))
}

loadLogs()
