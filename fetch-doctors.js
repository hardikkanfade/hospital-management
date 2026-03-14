async function checkDoctors() {
    const res = await fetch('http://localhost:3000/api/doctors');
    const data = await res.json();
    console.log(JSON.stringify(data, null, 2));
}
checkDoctors();
