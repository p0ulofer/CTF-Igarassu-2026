import os

from flask import Blueprint, render_template, send_from_directory

from CTFd.utils.decorators import authed_only

PLUGIN_DIR = os.path.dirname(os.path.abspath(__file__))
FILES_DIR = os.path.join(PLUGIN_DIR, "files")

intranet_game = Blueprint(
    "intranet_game",
    __name__,
    template_folder="templates",
    static_folder="assets",
    static_url_path="/assets",
)


@intranet_game.route("")
@intranet_game.route("/")
@authed_only
def index():
    return render_template("intranet_game.html")


@intranet_game.route("/download")
@authed_only
def download():
    return send_from_directory(
        FILES_DIR,
        "08_pagina_intranet.html",
        as_attachment=True,
        download_name="08_pagina_intranet.html",
    )


def load(app):
    app.register_blueprint(intranet_game, url_prefix="/intranet")
