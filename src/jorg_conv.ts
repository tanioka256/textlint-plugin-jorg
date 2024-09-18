import { Node } from "./jorg_types";
import tmp, { TmpNameOptions } from "tmp";
import { execFile, exec } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import util from "node:util";


/**
 * 入力ファイルの情報
 */
class InputFile {

    readonly abs_path: string;

    private readonly _is_tmp: boolean;

    constructor( abs_path: string,
                 mode?: "temporary" )
    {
        this.abs_path = abs_path;
        this._is_tmp  = (mode === "temporary");
    }

    disuse(): void
    {
        if ( this._is_tmp ) {
            fs.unlink( this.abs_path );
        }
    }

}


async function prepare_input_file( text: string,
                                   filePath?: string ): Promise<InputFile>
{
    if ( filePath ) {
        const abs_path = path.resolve( process.cwd(), filePath );
        return new InputFile( abs_path );
    }
    else {
        const tmp_path = await create_tmpfile_name( { prefix: "textlint-input-", postfix: ".org" } );
        await fs.writeFile( tmp_path, text, { encoding: 'utf-8' } );
        return new InputFile( tmp_path, "temporary" );
    }
}


function create_jorg_path(): Promise<string>
{
    return create_tmpfile_name( { prefix: "emacs-output-", postfix: ".json" } );
}


function create_tmpfile_name( options: TmpNameOptions ): Promise<string>
{
    return new Promise( ( resolve, reject ) => {
        tmp.tmpName( options, ( err, name ) => {
            if ( err ) {
                reject( err );
            }
            else {
                resolve( name );
            }
        } );
    } );
}


async function read_json_file( path: string ): Promise<unknown>
{
    const contents = await fs.readFile( path, { encoding: 'utf-8' } );

    return JSON.parse( contents );
}


function elisp_stringify( s: string ): string
{
    return JSON.stringify( s );
}


/**
 * `create_jorg_object` 関数のオプション
 */
export interface Options {

    /**
     * 入力 org ファイルのパス
     */
    filePath?: string;

    /**
     * `emacsclient` コマンド名または実行ファイルの絶対パス
     *
     * @defaultValue `"emacsclient"`
     */
    emacsclient?: string;

    /**
     * 接続する Emacs サーバー名
     *
     * `emacsclient` コマンドの `--socket-name` オプションに指定される。
     *
     * @example `"mysocket"`
     */
    emacs_socket_name?: string;

    /**
     * 変換の失敗時にサーバーを起動するためのコマンド
     *
     * @example `"emacs --daemon=mysocket"`
     */
    server_command?: string;

}


/**
 * org データを JORG オブジェクトに変換する。
 *
 * @param text - org 文書のテキスト
 *
 * @return 変換されたオブジェクト
 */
export function create_jorg_object( text: string ): Promise<Node>;


/**
 * org データを JORG オブジェクトに変換する。
 *
 * `filePath` が相対パスのときは `process.cwd` からの相対パスと解釈さ
 * れる。
 *
 * @param text     - 無視される
 * @param filePath - org ファイルのパス
 *
 * @return 変換されたオブジェクト
 */
export function create_jorg_object( text: string, filePath: string ): Promise<Node>;


/**
 * org データを JORG オブジェクトに変換する。
 *
 * `options.filePath` が指定されたときは `text` の内容が無視される。
 *
 * `options.filePath` が相対パスのときは `process.cwd` からの相対パスと
 * 解釈される。
 *
 * @param text    - org 文書のテキスト
 * @param options - オプション
 *
 * @return 変換されたオブジェクト
 */
export function create_jorg_object( text: string, options: Options ): Promise<Node>;


export async function create_jorg_object( text: string,
                                          path_or_opts?: string | Options ): Promise<Node>
{
    let options: Options = {};
    if ( typeof path_or_opts === "string" ) {
        options.filePath = path_or_opts;
    }
    else if ( path_or_opts !== undefined ) {
        options = path_or_opts;
    }

    const [input_file,
           json_path] = await Promise.all( [prepare_input_file( text, options.filePath ),
                                            create_jorg_path()] );

    try {
        await exec_emacsclient( input_file, json_path, options );
    }
    catch ( err ) {
        if ( options.server_command !== undefined ) {
            console.warn( "Conversion to JORG failed, so it will retry after starting the server." );
            await util.promisify( exec )( options.server_command );
            await exec_emacsclient( input_file, json_path, options );
        }
        else {
            throw err;
        }
    }

    input_file.disuse();

    const jorg_object = await read_json_file( json_path );
    fs.unlink( json_path );

    return jorg_object as Node;
}


function exec_emacsclient( input_file: InputFile,
                           json_path: string,
                           options: Options ): Promise<{ stdout: string,
                                                         stderr: string }>
{
    const  org_path_str = elisp_stringify( input_file.abs_path );
    const json_path_str = elisp_stringify( json_path );

    const cmd_args = [
        "--suppress-output",
        "--eval", "(require 'jorg-lib)",
        "--eval", `(jorg-create-jorg-file ${org_path_str} ${json_path_str})`,
    ];

    if ( options.emacs_socket_name !== undefined ) {
        cmd_args.unshift( `--socket-name=${options.emacs_socket_name}` );
    }

    const emacsclient = options.emacsclient ?? "emacsclient";

    const env = { ...process.env };
    delete env.ALTERNATE_EDITOR;

    return util.promisify( execFile )( emacsclient, cmd_args, { env } );
}
