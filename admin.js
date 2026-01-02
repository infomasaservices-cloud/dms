if(localStorage.getItem("role")!=="admin"){
    window.location.href="index.html";
}

function logout(){
    localStorage.removeItem("currentUser");
    localStorage.removeItem("role");
    window.location.href="index.html";
}

function getUsers(){ return JSON.parse(localStorage.getItem("users")) || {}; }
function saveUsers(users){ localStorage.setItem("users",JSON.stringify(users)); }

function renderUsers(){
    const users = getUsers();
    const tbody = document.getElementById("userList");
    tbody.innerHTML = "";
    Object.keys(users).forEach(u=>{
        const totalDebt = users[u].debts.reduce((acc,d)=>acc+d.amount,0).toFixed(2);
        const totalInterest = users[u].debts.reduce((acc,d)=>acc+d.amount*d.interest/100,0).toFixed(2);
        tbody.innerHTML += `<tr>
            <td>${u}</td>
            <td>₹${totalDebt}</td>
            <td>₹${totalInterest}</td>
            <td><button class="delete" onclick="deleteUser('${u}')">Delete</button></td>
        </tr>`;
    });
}

function deleteUser(u){
    if(confirm("Delete user " + u + "?")){
        const users = getUsers();
        delete users[u];
        saveUsers(users);
        renderUsers();
    }
}

renderUsers();
