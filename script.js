let books = JSON.parse(localStorage.getItem("books")) || [];

function save(){
localStorage.setItem("books", JSON.stringify(books));
updateTable();
}

function updateTable(){
let table = document.getElementById("libraryTable");

table.innerHTML = `
<tr>
<th>Title</th>
<th>Author</th>
<th>ISBN</th>
<th>Status</th>
<th>Student</th>
<th>Issue Date</th>
<th>Return Date</th>
</tr>`;

books.forEach(b => {
let row = table.insertRow();

row.insertCell(0).textContent = b.title;
row.insertCell(1).textContent = b.author;
row.insertCell(2).textContent = b.isbn;

let status = row.insertCell(3);
status.textContent = b.issued ? "Issued" : "Available";
status.className = b.issued ? "issued" : "available";

row.insertCell(4).textContent = b.student || "-";
row.insertCell(5).textContent = b.issueDate || "-";
row.insertCell(6).textContent = b.returnDate || "-";
});
}

function addBook(){
let title = document.getElementById("title").value.trim();
let author = document.getElementById("author").value.trim();
let isbn = document.getElementById("isbn").value.trim();

if(!title || !author || !isbn){
alert("Please fill all fields");
return;
}

if(books.find(b => b.isbn === isbn)){
alert("This ISBN already exists");
return;
}

books.push({
title,
author,
isbn,
issued:false,
student:"",
issueDate:null,
returnDate:null,
count:0
});

save();
alert("Book added successfully");

document.getElementById("title").value = "";
document.getElementById("author").value = "";
document.getElementById("isbn").value = "";
}

function issueBook(){
let isbn = document.getElementById("issueIsbn").value.trim();
let student = document.getElementById("studentId").value.trim();
let date = document.getElementById("issueDate").value;

if(!isbn || !student || !date){
alert("Please fill ISBN, Student ID and Issue Date");
return;
}

let book = books.find(b => b.isbn === isbn);

if(!book){
alert("Book not found");
return;
}

if(book.issued){
alert("Book already issued");
return;
}

book.issued = true;
book.student = student;
book.issueDate = date;
book.count++;

save();
alert("Book issued successfully");

document.getElementById("issueIsbn").value = "";
document.getElementById("studentId").value = "";
document.getElementById("issueDate").value = "";
}

function returnBook(){
let isbn = document.getElementById("returnIsbn").value.trim();
let student = document.getElementById("returnStudentId").value.trim();
let date = document.getElementById("returnDate").value;

if(!isbn || !student || !date){
alert("Please fill ISBN, Student ID and Return Date");
return;
}

let book = books.find(b => b.isbn === isbn);

if(!book || !book.issued){
alert("Invalid return");
return;
}

if(book.student !== student){
alert("Student ID does not match the one who issued this book");
return;
}

let issueDate = new Date(book.issueDate);
let returnDate = new Date(date);
let dueDate = new Date(issueDate);
dueDate.setDate(issueDate.getDate() + 14);

let overdueDays = 0;
let fine = 0;

if(returnDate > dueDate){
overdueDays = Math.ceil((returnDate - dueDate) / (1000 * 60 * 60 * 24));
fine = overdueDays * 5;
}

book.issued = false;
book.returnDate = date;

save();

let message = "Book returned successfully";
if(overdueDays > 0){
message = `Book returned with ${overdueDays} day(s) overdue. Fine: ${fine} BDT`;
}
alert(message);

document.getElementById("returnIsbn").value = "";
document.getElementById("returnStudentId").value = "";
document.getElementById("returnDate").value = "";
}

function searchTitle(){
let key = document.getElementById("searchTitleInput").value.toLowerCase();
let list = document.getElementById("results");

list.innerHTML = "";

let filtered = books.filter(b => b.title.toLowerCase().includes(key));
if(filtered.length === 0){
list.innerHTML = "<li>No books found</li>";
return;
}

filtered.forEach(b => {
let li = document.createElement("li");
li.textContent = b.title + " - " + b.author + " - " + b.isbn;
list.appendChild(li);
});
}

function searchAuthor(){
let key = document.getElementById("searchAuthorInput").value.toLowerCase();
let list = document.getElementById("results");

list.innerHTML = "";

let filtered = books.filter(b => b.author.toLowerCase().includes(key));
if(filtered.length === 0){
list.innerHTML = "<li>No books found</li>";
return;
}

filtered.forEach(b => {
let li = document.createElement("li");
li.textContent = b.title + " - " + b.author + " - " + b.isbn;
list.appendChild(li);
});
}

function searchIsbn(){
let key = document.getElementById("searchIsbnInput").value.trim();
let list = document.getElementById("results");

list.innerHTML = "";

let filtered = books.filter(b => b.isbn.includes(key));
if(filtered.length === 0){
list.innerHTML = "<li>No books found</li>";
return;
}

filtered.forEach(b => {
let li = document.createElement("li");
li.textContent = b.title + " - " + b.author + " - " + b.isbn;
list.appendChild(li);
});
}

function studentBooks(){
let student = document.getElementById("studentSearch").value.trim();
let list = document.getElementById("studentList");

list.innerHTML = "";

if(!student){
list.innerHTML = "<li>Please enter Student ID</li>";
return;
}

let studentBooks = books.filter(b => b.student === student);
if(studentBooks.length === 0){
list.innerHTML = "<li>No books found for this student</li>";
return;
}

studentBooks.forEach(b => {
let li = document.createElement("li");
let statusText = b.issued ? "Currently Issued" : "Returned";
li.textContent = b.title + " - " + b.isbn + " (" + statusText + ")";
list.appendChild(li);
});
}

function showTotal(){
document.getElementById("reportList").innerHTML =
"<li>Total Books: " + books.length + "</li>";
}

function showOverdue(){
let today = new Date();
let overdueList = [];

books.forEach(book => {
if(book.issued && book.issueDate){
let issueDate = new Date(book.issueDate);
let dueDate = new Date(issueDate);
dueDate.setDate(issueDate.getDate() + 14);
if(today > dueDate){
let overdueDays = Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24));
overdueList.push({
title: book.title,
student: book.student,
days: overdueDays,
fine: overdueDays * 5
});
}
}
});

if(overdueList.length === 0){
document.getElementById("reportList").innerHTML = "<li>No overdue books</li>";
} else {
let html = "<li><strong>Overdue Books:</strong></li>";
overdueList.forEach(book => {
html += `<li>${book.title} - Student: ${book.student} - Overdue: ${book.days} days - Fine: ${book.fine} BDT</li>`;
});
document.getElementById("reportList").innerHTML = html;
}
}

function showPopular(){
let sorted = [...books].sort((a,b) => (b.count || 0) - (a.count || 0));
let top3 = sorted.slice(0,3);

if(top3.length === 0 || top3.every(b => (b.count||0) === 0)){
document.getElementById("reportList").innerHTML = "<li>No issue records yet</li>";
return;
}

let html = "<li><strong>Most Popular Books:</strong></li>";
top3.forEach(book => {
if(book.count > 0){
html += `<li>${book.title} by ${book.author} - Issued ${book.count} time(s)</li>`;
}
});
document.getElementById("reportList").innerHTML = html;
}

updateTable();
