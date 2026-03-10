let cl = console.log;

const CommentForm = document.getElementById('CommentForm');
const nameControl = document.getElementById('name');
const emailcontrol = document.getElementById('email');
const bodyControl = document.getElementById('body');
const postIdControl = document.getElementById('postId');
const AddCommentBtn = document.getElementById('AddCommentBtn');
const UpdateCommentBtn = document.getElementById('UpdateCommentBtn');
const CommentContianer = document.getElementById('CommentContianer')

const BASE_URL = `https://jsonplaceholder.typicode.com`;
const COMMENT_URL = `${BASE_URL}/comments`;

let commetArr = [];

function snackBar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000

    })
}


function CreateCommentCard(arr) {
    commetArr = arr;
    let result = ``;

    for (let i = arr.length - 1; i >= 0; i--) {
        result += `
              <div class="col-md-4 mb-4" id="${arr[i].id}">
                <div class="card h-100">
                    <div class="card-header">
                        <h3>${arr[i].name}</h3>
                    </div>
                    <div class="card-body">
                        <h4>${arr[i].email}</h4>
                        <p>${arr[i].body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-outline-primary">Edit</button>
                        <button onclick="onRemove(this)" class="btn btn-outline-danger">Delete</button>
                    </div>
                </div>
            </div>
    
    `
    }
    CommentContianer.innerHTML = result;

}



function makeApiCall(method_name, api_url, msgbBody = null, cbFun) {
    spinner.classList.remove('d-none')

    setTimeout(() => {
        let xhr = new XMLHttpRequest();

        xhr.open(method_name, api_url, true)
        xhr.send(msgbBody);

        xhr.onload = function () {
            if (xhr.status >= 200 && xhr.status < 299) {
                let res = JSON.parse(xhr.response);

                if (method_name === 'POST') {
                    CommentForm.reset();
                    let comm = { ...JSON.parse(msgbBody), ...res }
                    cbFun(comm)
                    spinner.classList.add('d-none')
                    return
                }
                if (method_name === 'PATCH') {
                    cbFun(JSON.parse(msgbBody))
                    spinner.classList.add('d-none')
                    return
                }
                spinner.classList.add('d-none')
                cbFun(res);
            }else{
                snackBar('Something went Wrong !!!','error')
                spinner.classList.add('d-none')
            }
        }

    }, 100)
}

makeApiCall("GET", COMMENT_URL, null, CreateCommentCard)



function onCommentSumit(eve) {
    eve.preventDefault();

    let COMMENT_OBJ = {
        name: nameControl.value,
        email: emailcontrol.value,
        body: bodyControl.value,
        postId: postIdControl.value,

    }
    cl(COMMENT_OBJ)

    makeApiCall("POST", COMMENT_URL, JSON.stringify(COMMENT_OBJ), CreateSingCommtCard)

}


function CreateSingCommtCard(obj) {
    let col = document.createElement('div');
    col.className = `col-md-4 mb-4`;
    col.id = obj.id;

    col.innerHTML = `
                <div class="card h-100">
                    <div class="card-header">
                        <h3>${obj.name}</h3>
                    </div>
                    <div class="card-body">
                        <h4>${obj.email}</h4>
                        <p>${obj.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-outline-primary">Edit</button>
                        <button onclick="onRemove(this)" class="btn btn-outline-danger">Delete</button>
                    </div>
                </div>
    
    `

    CommentContianer.prepend(col)
}


function onEdit(ele) {
    let EDIT_ID = ele.closest('.col-md-4').id;
    localStorage.setItem("EDIT_ID", EDIT_ID);

    let EDIT_URL = `${BASE_URL}/comments/${EDIT_ID}`

    makeApiCall("GET", EDIT_URL, null, PatchDataInForm)
}

function PatchDataInForm(comObj) {
    nameControl.value = comObj.name;
    emailcontrol.value = comObj.email;
    bodyControl.value = comObj.body;
    postIdControl.value = comObj.value;
    AddCommentBtn.classList.add('d-none')
    UpdateCommentBtn.classList.remove('d-none');
}

function onComUpdate() {
    let UPDATE_ID = localStorage.getItem('EDIT_ID');

    let UPDATE_OBJ = {
        name: nameControl.value,
        email: emailcontrol.value,
        body: bodyControl.value,
        postId: postIdControl.value,
        id: UPDATE_ID
    }

    cl(UPDATE_OBJ);

    let UPDATE_URL = `${BASE_URL}/comments/${UPDATE_ID}`

    makeApiCall("PATCH", UPDATE_URL, JSON.stringify(UPDATE_OBJ), comCardUpdateInUI)
}

function comCardUpdateInUI(obj) {
    CommentForm.reset();

    let col = document.getElementById(obj.id);
    col.querySelector('.card-header h3').innerText = obj.name;
    col.querySelector('.card-body h4').innerText = obj.email;
    col.querySelector('.card-body p').innerText = obj.body;
    UpdateCommentBtn.classList.add('d-none');
    AddCommentBtn.classList.remove('d-none');

}

function onRemove(ele) {
    let REMOVE_ID = ele.closest('.col-md-4').id

    Swal.fire({
        title: `Do you want to remove the CommentPost whit id ${REMOVE_ID}`,
       
        showCancelButton: true,
        confirmButtonText: "Remove",
        
    }).then((result) => {
        if (result.isConfirmed) {
           localStorage.setItem('REMOVE_ID', REMOVE_ID)
           let REMOVE_URL = `${BASE_URL}/comments/${REMOVE_ID}`;
           makeApiCall("DELETE", REMOVE_URL, null, CardRemoveFromUI)
        }
    });

    

}

function CardRemoveFromUI(res) {
    let REMOVE_ID = localStorage.getItem('REMOVE_ID');
    document.getElementById(REMOVE_ID).remove();
}


CommentForm.addEventListener('submit', onCommentSumit)
UpdateCommentBtn.addEventListener('click', onComUpdate)