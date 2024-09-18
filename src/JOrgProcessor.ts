import type { TextlintPluginProcessor,
              TextlintPluginOptions } from "@textlint/types";
import { parse } from "./parser";


export class JOrgProcessor implements TextlintPluginProcessor {

    private readonly _opt_extensions: string[];
    private readonly _emacsclient?: string;
    private readonly _emacs_socket_name?: string;
    private readonly _server_command?: string;

    constructor( options: TextlintPluginOptions = {} )
    {
        if ( is_valid_extensions_option( options["extensions"] ) ) {
            this._opt_extensions = Array.from( options["extensions"] ?? [] );
        }
        else {
            console.warn( "Option 'extensions' is invalid value." )
            this._opt_extensions = [];
        }

        this._emacsclient       = get_string_option( options, "emacsclient" );
        this._emacs_socket_name = get_string_option( options, "emacs_socket_name" );
        this._server_command    = get_string_option( options, "server_command" );
    }

    availableExtensions()
    {
        return [".org"].concat( this._opt_extensions );
    }

    processor( _extension: string )
    {
        const self = this;

        return {
            preProcess( text: string, filePath?: string )
            {
                return parse( text, {
                    filePath,
                    emacsclient:       self._emacsclient,
                    emacs_socket_name: self._emacs_socket_name,
                    server_command:    self._server_command,
                } );
            },

            postProcess( messages: Array<any>, filePath?: string )
            {
                return {
                    messages,
                    filePath: filePath ?? "<text>"
                };
            }
        }
    }

}


function is_valid_extensions_option( exts: unknown ): exts is string[] | undefined
{
    if ( exts !== undefined ) {
        if ( !Array.isArray( exts ) ) {
            return false;
        }
        else if ( !exts.every( ( v, _i, _a ) => typeof v === 'string' ) ) {
            return false;
        }
    }
    return true;
}


function get_string_option( options: TextlintPluginOptions,
                            name: string ): string | undefined
{
    const value = options[name];

    if ( value === undefined || typeof value === "string" ) {
        return value;
    }
    else {
        console.warn( `Option '${name}' is invalid value.` )
        return undefined;
    }
}
