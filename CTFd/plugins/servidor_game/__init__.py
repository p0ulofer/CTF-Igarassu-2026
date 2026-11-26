import os

from flask import Blueprint, render_template, send_from_directory

from CTFd.utils.decorators import authed_only

PLUGIN_DIR = os.path.dirname(os.path.abspath(__file__))
FILES_DIR = os.path.join(PLUGIN_DIR, "files")

servidor_game = Blueprint(
    "servidor_game",
    __name__,
    template_folder="templates",
    static_folder="assets",
    static_url_path="/assets",
)


@servidor_game.route("")
@servidor_game.route("/")
@authed_only
def index():
    return render_template("servidor_game.html")


@servidor_game.route("/download")
@authed_only
def download():
    return send_from_directory(
        FILES_DIR,
        "07_auth.log",
        as_attachment=True,
        download_name="07_auth.log",
    )


def load(app):
    app.register_blueprint(servidor_game, url_prefix="/servidor")
