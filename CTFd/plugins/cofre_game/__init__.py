import os

from flask import Blueprint, render_template, send_from_directory

from CTFd.utils.decorators import authed_only

PLUGIN_DIR = os.path.dirname(os.path.abspath(__file__))
FILES_DIR = os.path.join(PLUGIN_DIR, "files")

cofre_game = Blueprint(
    "cofre_game",
    __name__,
    template_folder="templates",
    static_folder="assets",
    static_url_path="/assets",
)


@cofre_game.route("")
@cofre_game.route("/")
@authed_only
def index():
    return render_template("cofre_game.html")


@cofre_game.route("/download")
@authed_only
def download():
    return send_from_directory(
        FILES_DIR,
        "09_cofre.zip",
        as_attachment=True,
        download_name="09_cofre.zip",
    )


def load(app):
    app.register_blueprint(cofre_game, url_prefix="/cofre")
