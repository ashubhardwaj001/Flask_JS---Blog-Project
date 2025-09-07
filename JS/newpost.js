const create_post = document.querySelector(".submit-btn");

create_post.addEventListener("click",new_p);

async function new_p(event) {
    event.preventDefault();

    data = {
        title:document.getElementById("title").value,
        content:document.getElementById("content").value
    };

    let response =  await fetch("http://127.0.0.1:5000/create_post",{
        method:"POST",
        headers:{
            "Content-Type":"application/json"
        },
        body : JSON.stringify(data),
        credentials : "include"
    });

    let result = await response.json()

    if (response.ok){
        alert(result.message);
    }
}
