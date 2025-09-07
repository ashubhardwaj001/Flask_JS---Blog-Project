from flaskblog import app,db,bcrypt
from flask import jsonify,request,url_for
from flaskblog.forms import RegistrationForm,LoginForm
from flaskblog.models import User,Post
from werkzeug.datastructures import MultiDict
from flask_login import login_user, current_user,logout_user,login_required
import os
import secrets
from PIL import Image



@app.route('/')
def home():
    return jsonify({"message": "Hello by flask!!"})

@app.route("/register", methods=['POST'])
def register():
    data = request.get_json()  # ✅ correctly parse JSON
    
    # Convert JSON into MultiDict so FlaskForm can validate
    form = RegistrationForm(MultiDict(data))

    if form.validate():
        hashed_pw = bcrypt.generate_password_hash(form.password.data).decode("utf-8")
        user = User(username=form.username.data,
                    email=form.email.data,
                    password=hashed_pw)
        db.session.add(user)
        db.session.commit()
        return jsonify({"message": f"User {form.username.data} registered successfully!"}), 201
    else:
        # collect all validation errors
        return jsonify({"errors": form.errors}), 400


@app.route("/login",methods=['POST','GET'])
def login():

    data = request.get_json()

    if not data:
        return jsonify({"error": "Invalid request, JSON required"}), 400

    form  = LoginForm(MultiDict(data))

    if form.validate():
        user = User.query.filter_by(email = form.email.data).first()
        if user and bcrypt.check_password_hash(user.password, form.password.data):
            login_user(user)
        
            return jsonify({"message": "Login Successful"}), 200
        
        else:
            return jsonify({"error": "Invalid Username or Password"}), 401
    
    else:
        return jsonify({'errors':form.errors}),400
    


@app.route("/logout", methods=["POST"])
@login_required
def logout():
    print("Logout route hit ✅")
    logout_user()
    return jsonify({"message": "Logged out successfully"}), 200


def save_picture(form_picture):
    # Make sure directory exists
    picture_folder = os.path.join(app.root_path, 'static', 'profile-pics')
    os.makedirs(picture_folder, exist_ok=True)

    random_hex = secrets.token_hex(8)
    _, f_ext = os.path.splitext(form_picture.filename)
    picture_fn = random_hex + f_ext
    picture_path = os.path.join(picture_folder, picture_fn)

    output_size = (300, 300)
    i = Image.open(form_picture)
    i.thumbnail(output_size)
    i.save(picture_path)

    return picture_fn


@app.route("/get-info", methods=['GET'])
@login_required
def get_info():
    user_data = {
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
        "image_file": url_for('static', filename='profile-pics/' + current_user.image_file, _external=True)
    }

    return jsonify(user_data)




@app.route("/update-info", methods=['POST'])
@login_required
def update_info():

    username = request.form.get("username")
    email = request.form.get("email")
    password = request.form.get("password")

    if username:
        current_user.username = username
    if email:
        current_user.email = email
    if password:
        current_user.password = bcrypt.generate_password_hash(password).decode("utf-8")

    if "profile_pic" in request.files:
        file = request.files["profile_pic"]
        if file:
            picture_file = save_picture(file)
            current_user.image_file = picture_file

    db.session.commit()
    return jsonify({"message": "User information updated successfully"})


from sqlalchemy.exc import SQLAlchemyError

@app.route("/create_post", methods=['POST'])
@login_required
def create_post():
    data = request.get_json()

    if not data or "title" not in data or "content" not in data:
        return jsonify({"message": "Title and Content are required"}), 400

    title = data["title"]
    content = data["content"]

    try:
        new_post = Post(title=title, content=content, user_id=current_user.id)
        db.session.add(new_post)
        db.session.commit()
        return jsonify({"message": "Post Created Successfully"}), 201
    except SQLAlchemyError as e:
        db.session.rollback()  # undo changes if something goes wrong
        return jsonify({"message": "Failed to create post", "error": str(e)}), 500


@app.route("/get_post", methods=['GET'])
def get_post():
    posts = Post.query.all()

    post_list = []

    for post in posts:
        post_list.append({
            "id" : post.id,
            "user_id": post.author.id,
            "username": post.author.username,
            "title": post.title,
            "content": post.content,
            "image": url_for('static', filename='profile-pics/' + post.author.image_file, _external=True)  # full URL
        })
    

    return jsonify(post_list), 200


@app.route("/delete_post", methods=['POST'])
@login_required
def delete_post():
    data = request.get_json()

    post_id = data.get("postId")
    if not post_id:
        return jsonify({"error": "Post ID not provided"}), 400

    post = Post.query.get(post_id)

    if not post:
        return jsonify({"error": "Post not found"}), 404

    if post.user_id != current_user.id:
        return jsonify({"error": "Unauthorized"}), 403
    
    db.session.delete(post)
    db.session.commit()

    return jsonify({"message": "Post deleted successfully"}), 200



@app.route("/get_post/<int:post_id>", methods=['GET'])
@login_required
def get_single_post(post_id):
    post = Post.query.get(post_id)
    if not post:
        return jsonify({"error": "Post not found"}), 404
    if post.user_id != current_user.id:
        return jsonify({"error": "Unauthorized"}), 403

    return jsonify({
        "id": post.id,
        "title": post.title,
        "content": post.content
    }), 200



@app.route("/update_post", methods=['POST'])
@login_required
def update_post():
    data = request.get_json()
    post_id = data.get("postId")
    title = data.get("title")
    content = data.get("content")

    post = Post.query.get(post_id)
    if not post:
        return jsonify({"error": "Post not found"}), 404
    if post.user_id != current_user.id:
        return jsonify({"error": "Unauthorized"}), 403

    post.title = title
    post.content = content
    db.session.commit()

    return jsonify({"message": "Post updated successfully"}), 200
    
