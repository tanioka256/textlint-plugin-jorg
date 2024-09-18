/**
 * JORG の文字位置から textlint の位置へ変換
 *
 * JORG の :begin プロパティなどの位置情報を TxtNode の loc プロパティ
 * などの値に変換する。
 *
 * JORG の文字位置は Unicode ポイント単位で、textlint の文字位置は
 * UTF-16 コード単位となる。つまり JORG での 1 文字が textlint では複
 * 数の文字になることがある。
 */
export class PositionConverter {

    private readonly _position:      number[];
    private readonly _line:          number[];
    private readonly _column:        number[];
    private readonly _jorg_position: number[];


    /**
     * 各メソッドの jorg_pos パラメータには 1 から jorg_pos_upper まで
     * の数値でなければならない。
     *
     * jorg_pos_upper は最後の文字の次の位置を表す。
     * jorg_pos_upper >= 1 が成り立つ。
     */
    readonly jorg_pos_upper: number;


    /**
     * 各メソッドの text_pos パラメータには 0 から text_pos_upper まで
     * の数値でなければならない。
     *
     * text_pos_upper は最後の文字の次の位置を表す。
     * text_pos_upper >= 0 が成り立つ。
     */
    readonly text_pos_upper: number;


    /**
     * 初期化
     *
     * @param text - textlint 内での文書を表現する文字列
     */
    constructor( text: string )
    {
        this._position = [];
        this._line     = [];
        this._column   = [];

        let jorg_pos  = 1;  // Unicode ポイント単位
        let text_pos  = 0;  // UTF-16 コード単位
        let text_col  = 0;  // UTF-16 コード単位
        let text_line = 1;

        if ( text.length >= 1 && text.charCodeAt( 0 ) === 0xFEFF ) {
            // BOM を読み飛ばす
            text_pos += 1;
        }

        let state: "general" | "CR" = "general";

        for ( const char of text.slice( text_pos ) ) {
            if ( state === "CR" ) {
                this._position[jorg_pos] = text_pos;
                this._line[jorg_pos]     = text_line;
                this._column[jorg_pos]   = text_col;
                jorg_pos  += 1;
                text_line += 1;

                if ( char === '\n' ) {
                    // CRLF 改行
                    text_pos += 2;
                    text_col  = 0;
                    state = "general";
                }
                else if ( char === '\r' ) {
                    // CR 改行
                    text_pos += 1;
                    text_col  = 0;
                }
                else {
                    // CR 改行
                    text_pos += 1;
                    text_col  = 0;

                    // 通常文字
                    this._position[jorg_pos] = text_pos;
                    this._line[jorg_pos]     = text_line;
                    this._column[jorg_pos]   = text_col;
                    jorg_pos += 1;
                    text_pos += char.length;
                    text_col += char.length;
                    state = "general";
                }
            }
            else {
                // assert state === "general"
                if ( char === '\n' ) {
                    // LF 改行
                    this._position[jorg_pos] = text_pos;
                    this._line[jorg_pos]     = text_line;
                    this._column[jorg_pos]   = text_col;
                    jorg_pos  += 1;
                    text_pos  += 1;
                    text_col   = 0;
                    text_line += 1;
                }
                else if ( char === '\r' ) {
                    state = "CR";
                }
                else {
                    // 通常文字
                    this._position[jorg_pos] = text_pos;
                    this._line[jorg_pos]     = text_line;
                    this._column[jorg_pos]   = text_col;
                    jorg_pos += 1;
                    text_pos += char.length;
                    text_col += char.length;
                }
            }
        }

        //--- ここでは char == EOF とみなす

        if ( state === "CR" ) {
            // CR 改行
            this._position[jorg_pos] = text_pos;
            this._line[jorg_pos]     = text_line;
            this._column[jorg_pos]   = text_col;
            jorg_pos  += 1;
            text_pos  += 1;
            text_col   = 0;
            text_line += 1;
        }

        // 最後の文字の次の位置
        this._position[jorg_pos] = text_pos;
        this._line[jorg_pos]     = text_line;
        this._column[jorg_pos]   = text_col;

        // 逆変換テーブルを作成
        this._jorg_position = new Array<number>( text_pos + 1 ).fill( -1 );
        for ( let i = 1; i <= jorg_pos; ++i ) {
            this._jorg_position[this._position[i]] = i;
        }

        this.jorg_pos_upper = jorg_pos;
        this.text_pos_upper = text_pos;
    }


    /**
     * JORG 文書の jorg_pos 位置にある文字が、text 内のどの位置に対応
     * するかを返す。
     *
     * @param jorg_pos - JORG での文字位置
     *
     * @return text 内の文字位置 (先頭の文字が 0)
     */
    position( jorg_pos: number ): number
    {
        return this._position[jorg_pos];
    }


    /**
     * JORG 文書の jorg_pos 位置にある文字が、何行目にあるかを返す。
     *
     * @param jorg_pos - JORG での文字位置
     *
     * @return 行位置 (先頭の行が 1)
     */
    line( jorg_pos: number ): number
    {
        return this._line[jorg_pos];
    }


    /**
     * JORG 文書の jorg_pos 位置にある文字が、行の先頭から何文字目にあ
     * るかを返す。
     *
     * @param jorg_pos - JORG での文字位置
     *
     * @return 行の先頭からの位置 (先頭の文字が 0)
     */
    column( jorg_pos: number ): number
    {
        return this._column[jorg_pos];
    }


    /**
     * text の位置を JORG 文書の位置に変換する。つまり position() の逆
     * 変換である。
     *
     * `text_pos` が JORG 文書の位置と対応しない場合は -1 を返す。
     *
     * @param text_pos - text での文字位置
     *
     * @return JORG 文書での文字位置
     */
    jorg_position( text_pos: number ): number
    {
        return this._jorg_position[text_pos];
    }

}
