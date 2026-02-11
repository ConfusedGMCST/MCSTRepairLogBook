const testpw = "test"

function postData(uuid, pass, adm) {
	fetch('/api/alterpass', {
		method: 'POST',
                headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ "uuid": uuid, "pass": pass, "adm": adm })
	});
	console.log(JSON.stringify({ uuid, pass, adm }));
}

function postUser(uuid, pass, isSuper, adm) {
        fetch('/api/adduser', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ "uuid": uuid, "pass": pass, "isSuper": isSuper, "adm": adm })
        }).finally(function() {
		return true;
	});
        console.log(JSON.stringify({ uuid, pass, isSuper, adm }));
}

function rmUser(uuid, adm) {
	fetch('/api/removeuser', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ "uuid": uuid, "adm": adm })
	}).finally(function() {
		return true;
	});
	console.log(JSON.stringify({ uuid, adm }));
}

class User {
    constructor(data) {
        this.uuid = data.uuid;
        this.hash = data.hash;
    }
    sideDisplay (parent) {
	const line = document.createElement('hr');
        const infoHolder = document.createElement('div');
        const infoDisplay = document.createElement('h3');
	    const hashDisplay = document.createElement('h4');
        const infoBtn = document.createElement('button');
	
//	line.style = "width: 50%; align: right";

        infoDisplay.textContent = `${this.uuid}`;
	    hashDisplay.textContent = `Password Hash: ${this.hash}`;
        infoBtn.textContent = `change password`

        parent.appendChild(infoHolder);
	infoHolder.appendChild(line);
        infoHolder.appendChild(infoDisplay);
	    infoHolder.appendChild(hashDisplay);
        infoHolder.appendChild(infoBtn);
        
        infoBtn.addEventListener("click", () => {
            const inptContainer = document.createElement('div');
            const oldPw = document.createElement('input');
            const newPw = document.createElement('input');
            const confirm = document.createElement('button');

            oldPw.textContent = "Old Password";
            newPw.textContent = "New Password";
		    newPw.type = "password";
            confirm.textContent = "Confirm"

            infoHolder.appendChild(inptContainer)
            inptContainer.appendChild(oldPw);
            inptContainer.appendChild(newPw);
            inptContainer.appendChild(confirm);

            confirm.addEventListener("click", () => {
                postData(this.uuid, oldPw.value, newPw.value);
                infoHolder.removeChild(inptContainer);
            });
        });
    }
}

(function() { //wrapped it like this so the function is uncallable via console
    const loginContainer = document.getElementById("loginContainer");
    const password = document.getElementById("pwInput");
    const loginBtn = document.getElementById("loginBtn");
    
    function loadUsers(parent) {
        fetch('/api/registered') //nolan you make the user db this is just placeholder code
        .then(response => response.json())
        .then(jsonData => {
	    jsonData.forEach((e) => {
		    user = new User(e);
            user.sideDisplay(parent);
        })})
        .catch(err => console.error('Error loading file:', err))
    }

    function main() {
        document.body.removeChild(loginContainer);
        const newUserHolder = document.createElement('div');
        let users = document.createElement("div");
    
        const label = document.createElement('h2');
        const uuid = document.createElement('input');
        const pwInput = document.createElement('input');
        const permissions = document.createElement('input');
        const adminPw = document.createElement('input');
        const submitBtn = document.createElement('button');
	submitBtn.textContent = "create passkey";
	permissions.type = "checkbox";

        label.textContent = "Create new user passkey"
	uuid.style = "display: grid";
	pwInput.style = "display: grid";
	permissions.style = "display: grid";
	adminPw.style = "display: grid";
	submitBtn.style = "display: grid";
	
	uuid.placeholder = "UUID";
        pwInput.placeholder = "User Passkey";
        adminPw.placeholder = "Superuser Passkey";

        document.body.appendChild(newUserHolder);
        document.body.appendChild(users);
        
        newUserHolder.appendChild(label);
        newUserHolder.appendChild(uuid);
        newUserHolder.appendChild(pwInput);
        newUserHolder.appendChild(permissions);
        newUserHolder.appendChild(adminPw);
        newUserHolder.appendChild(submitBtn);

	const delUser = document.createElement('h2');
	const delUUID = document.createElement('input');
	const delAdmin = document.createElement('input');
	const delBtn = document.createElement('button');

	delBtn.textContent = "delete passkey";
	delUser.textContent = "Delete user passkey";
	delUUID.placeholder = "Passkey UUID to delete";
	delAdmin.placeholder = "Superuser Passkey";

	delBtn.style = "display: grid";
        delUUID.style = "display: grid";
        delAdmin.style = "display: grid";
        delUser.style = "display: grid";

	newUserHolder.appendChild(delUser);
        newUserHolder.appendChild(delUUID);
        newUserHolder.appendChild(delAdmin);
        newUserHolder.appendChild(delBtn);

        submitBtn.addEventListener("click", () => {
            	let res = postUser(uuid.value, pwInput.value, permissions.value, adminPw.value);
		users.innerHTML = '';
		let tmr = setTimeout(() => {
			loadUsers(users);
		}, 500);
        });
	
	delBtn.addEventListener("click", () => {
		let res2 = rmUser(delUUID.value, delAdmin.value);
		users.innerHTML = '';
		let tmr2 = setTimeout(() => {
			loadUsers(users);
		}, 500);
	});

        users.setAttribute('align', 'right')
        loadUsers(users);
    }

    loginBtn.addEventListener("click", () => {
	    let match;

        if (password.value === "") {
            alert("Please enter a password.");
        }
		fetch(`/api/admin?pw=${password.value}`)
        	.then(response => response.json())
        	.then(jsonData => {
			console.log("fm: " + jsonData.foundMatch);
            	if (jsonData.foundMatch) {
				    main(); 
			    }
        	})
        	.catch(err => console.error('Error loading file:', err))
	    console.log(match);
        //successful login would probably be backend so im gonna leave that to you
        //if (match) {
          //  main();
        //}
    });
})();
