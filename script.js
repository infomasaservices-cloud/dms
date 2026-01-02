let currentUser = localStorage.getItem("currentUser");
if(!currentUser || localStorage.getItem("role") !== "user"){
    window.location.href = "index.html";
}
document.getElementById("userLabel").innerText = currentUser;

// Load users
function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || {};
}
function saveUsers(users) { localStorage.setItem("users", JSON.stringify(users)); }

// Logout
function logout() { localStorage.removeItem("currentUser"); localStorage.removeItem("role"); window.location.href="index.html"; }

// Debt Functions
function addDebt(){
    const users = getUsers();
    users[currentUser].debts.push({
        name: name.value,
        amount: parseFloat(amount.value),
        interest: parseFloat(interest.value),
        due: due.value
    });
    saveUsers(users);
    render();
    document.querySelectorAll("#app input, #dashboard input").forEach(i=>i.value="");
}

function deleteDebt(i){
    const users = getUsers();
    users[currentUser].debts.splice(i,1);
    saveUsers(users);
    render();
}

// EMI Calculator
function calcEMI(principal, rate, months){
    if(!rate) return principal/months || 0;
    let r = rate/(12*100);
    return principal*r*(Math.pow(1+r, months))/(Math.pow(1+r, months)-1);
}

// Render debts, summary, chart
function render(){
    const users = getUsers();
    const debts = users[currentUser].debts;
    const list = document.getElementById("debtList");
    list.innerHTML = "";

    let totalDebt = 0, totalInterest=0;

    debts.forEach((d,i)=>{
        let emi = calcEMI(d.amount,d.interest,12).toFixed(2);
        list.innerHTML += `<tr>
            <td>${d.name}</td>
            <td>₹${d.amount}</td>
            <td>${d.interest}%</td>
            <td>₹${emi}</td>
            <td>${d.due || '-'}</td>
            <td><button class="delete" onclick="deleteDebt(${i})">Delete</button></td>
        </tr>`;
        totalDebt += d.amount;
        totalInterest += d.amount*d.interest/100;
    });

    document.getElementById("totalDebt").innerText = totalDebt.toFixed(2);
    document.getElementById("totalInterest").innerText = totalInterest.toFixed(2);
    document.getElementById("pendingAmount").innerText = (totalDebt+totalInterest).toFixed(2);

    renderChart(debts);
}

// Charts
function renderChart(debts){
    const ctx = document.getElementById("debtChart").getContext("2d");
    const labels = debts.map(d=>d.name);
    const data = debts.map(d=>d.amount + (d.amount*d.interest/100));
    if(window.myChart) window.myChart.destroy();
    window.myChart = new Chart(ctx,{
        type:'pie',
        data:{ labels, datasets:[{ data, backgroundColor: ['#0d6efd','#6c757d','#198754','#dc3545','#ffc107','#6610f2','#20c997'] }] },
        options:{ responsive:true, plugins:{ legend:{ position:'bottom' } } }
    });
}

// Export PDF
async function exportPDF(){
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Debt Report - " + currentUser, 10, 10);
    const users = getUsers();
    const debts = users[currentUser].debts;
    let y = 20;
    debts.forEach(d=>{
        doc.text(`Name: ${d.name} | Amount: ₹${d.amount} | Interest: ${d.interest}% | Due: ${d.due}`, 10, y);
        y += 10;
    });
    doc.save("Debt_Report.pdf");
}

render();
