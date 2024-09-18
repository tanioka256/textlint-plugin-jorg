import { replace_node_for_japanese } from "../src/japanese";
import type { TxtParagraphNode } from "@textlint/ast-node-types";


describe( "japanese module", () => {

    describe( "replace_node_for_japanese function", () => {

        test( "empty", () => {

            const paragraph: TxtParagraphNode = {
                type: "Paragraph",
                raw: "",
                range: [0, 0],
                loc: {
                    start: { line: 1, column: 0 },
                    end:   { line: 1, column: 0 },
                },
                children: [],
            };

            replace_node_for_japanese( paragraph );

            expect( paragraph.children ).toStrictEqual( [] );
        } );

        test( "space", () => {

            const paragraph: TxtParagraphNode = {
                type: "Paragraph",
                raw: " \t ",
                range: [0, 3],
                loc: {
                    start: { line: 1, column: 0 },
                    end:   { line: 1, column: 3 },
                },
                children: [
                    {
                        type: "Str",
                        value: " \t ",
                        raw: " \t ",
                        range: [0, 3],
                        loc: {
                            start: { line: 1, column: 0 },
                            end:   { line: 1, column: 3 },
                        },
                    }
                ],
            };

            replace_node_for_japanese( paragraph );

            expect( paragraph.children ).toStrictEqual( [
                {
                    type: "Str",
                    value: " \t ",
                    raw: " \t ",
                    range: [0, 3],
                    loc: {
                        start: { line: 1, column: 0 },
                        end:   { line: 1, column: 3 },
                    },
                }
            ] );
        } );

        test( "newline", () => {

            const paragraph: TxtParagraphNode = {
                type: "Paragraph",
                raw: "\n",
                range: [0, 1],
                loc: {
                    start: { line: 1, column: 0 },
                    end:   { line: 2, column: 0 },
                },
                children: [
                    {
                        type: "Str",
                        value: "\n",
                        raw: "\n",
                        range: [0, 1],
                        loc: {
                            start: { line: 1, column: 0 },
                            end:   { line: 2, column: 0 },
                        },
                    }
                ],
            };

            replace_node_for_japanese( paragraph );

            expect( paragraph.children ).toStrictEqual( [
                {
                    type: "Str",
                    value: "\n",
                    raw: "\n",
                    range: [0, 1],
                    loc: {
                        start: { line: 1, column: 0 },
                        end:   { line: 2, column: 0 },
                    },
                }
            ] );
        } );

        test( "newline+space", () => {

            const paragraph: TxtParagraphNode = {
                type: "Paragraph",
                raw: "\n \t ",
                range: [0, 4],
                loc: {
                    start: { line: 1, column: 0 },
                    end:   { line: 2, column: 3 },
                },
                children: [
                    {
                        type: "Str",
                        value: "\n",
                        raw: "\n",
                        range: [0, 1],
                        loc: {
                            start: { line: 1, column: 0 },
                            end:   { line: 2, column: 0 },
                        },
                    },
                    {
                        type: "Str",
                        value: " \t ",
                        raw: " \t ",
                        range: [1, 4],
                        loc: {
                            start: { line: 2, column: 0 },
                            end:   { line: 2, column: 3 },
                        },
                    }
                ],
            };

            replace_node_for_japanese( paragraph );

            expect( paragraph.children ).toStrictEqual( [
                {
                    type: "Str",
                    value: "\n",
                    raw: "\n",
                    range: [0, 1],
                    loc: {
                        start: { line: 1, column: 0 },
                        end:   { line: 2, column: 0 },
                    },
                },
                {
                    type: "Str",
                    value: " \t ",
                    raw: " \t ",
                    range: [1, 4],
                    loc: {
                        start: { line: 2, column: 0 },
                        end:   { line: 2, column: 3 },
                    },
                }
            ] );
        } );

        test( "space+en", () => {

            const paragraph: TxtParagraphNode = {
                type: "Paragraph",
                raw: " \t abc",
                range: [0, 3],
                loc: {
                    start: { line: 1, column: 0 },
                    end:   { line: 1, column: 6 },
                },
                children: [
                    {
                        type: "Str",
                        value: " \t ",
                        raw: " \t ",
                        range: [0, 3],
                        loc: {
                            start: { line: 1, column: 0 },
                            end:   { line: 1, column: 3 },
                        },
                    },
                    {
                        type: "Str",
                        value: "abc",
                        raw: "abc",
                        range: [3, 6],
                        loc: {
                            start: { line: 1, column: 3 },
                            end:   { line: 1, column: 6 },
                        },
                    }
                ],
            };

            replace_node_for_japanese( paragraph );

            expect( paragraph.children ).toStrictEqual( [
                {
                    type: "Str",
                    value: " \t ",
                    raw: " \t ",
                    range: [0, 3],
                    loc: {
                        start: { line: 1, column: 0 },
                        end:   { line: 1, column: 3 },
                    },
                },
                {
                    type: "Str",
                    value: "abc",
                    raw: "abc",
                    range: [3, 6],
                    loc: {
                        start: { line: 1, column: 3 },
                        end:   { line: 1, column: 6 },
                    },
                }
            ] );
        } );

        test( "space+ja", () => {

            const paragraph: TxtParagraphNode = {
                type: "Paragraph",
                raw: " \t いろは",
                range: [0, 3],
                loc: {
                    start: { line: 1, column: 0 },
                    end:   { line: 1, column: 6 },
                },
                children: [
                    {
                        type: "Str",
                        value: " \t ",
                        raw: " \t ",
                        range: [0, 3],
                        loc: {
                            start: { line: 1, column: 0 },
                            end:   { line: 1, column: 3 },
                        },
                    },
                    {
                        type: "Str",
                        value: "いろは",
                        raw: "いろは",
                        range: [3, 6],
                        loc: {
                            start: { line: 1, column: 3 },
                            end:   { line: 1, column: 6 },
                        },
                    }
                ],
            };

            replace_node_for_japanese( paragraph );

            expect( paragraph.children ).toStrictEqual( [
                {
                    type: "Html",
                    value: "<span/>",
                    raw: " \t ",
                    range: [0, 3],
                    loc: {
                        start: { line: 1, column: 0 },
                        end:   { line: 1, column: 3 },
                    },
                },
                {
                    type: "Str",
                    value: "いろは",
                    raw: "いろは",
                    range: [3, 6],
                    loc: {
                        start: { line: 1, column: 3 },
                        end:   { line: 1, column: 6 },
                    },
                }
            ] );
        } );

        test( "newline+en", () => {

            const paragraph: TxtParagraphNode = {
                type: "Paragraph",
                raw: "\nabc",
                range: [0, 4],
                loc: {
                    start: { line: 1, column: 0 },
                    end:   { line: 2, column: 3 },
                },
                children: [
                    {
                        type: "Str",
                        value: "\n",
                        raw: "\n",
                        range: [0, 1],
                        loc: {
                            start: { line: 1, column: 0 },
                            end:   { line: 2, column: 0 },
                        },
                    },
                    {
                        type: "Str",
                        value: "abc",
                        raw: "abc",
                        range: [1, 4],
                        loc: {
                            start: { line: 2, column: 0 },
                            end:   { line: 2, column: 3 },
                        },
                    }
                ],
            };

            replace_node_for_japanese( paragraph );

            expect( paragraph.children ).toStrictEqual( [
                {
                    type: "Str",
                    value: "\n",
                    raw: "\n",
                    range: [0, 1],
                    loc: {
                        start: { line: 1, column: 0 },
                        end:   { line: 2, column: 0 },
                    },
                },
                {
                    type: "Str",
                    value: "abc",
                    raw: "abc",
                    range: [1, 4],
                    loc: {
                        start: { line: 2, column: 0 },
                        end:   { line: 2, column: 3 },
                    },
                }
            ] );
        } );

        test( "newline+ja", () => {

            const paragraph: TxtParagraphNode = {
                type: "Paragraph",
                raw: "\nいろは",
                range: [0, 4],
                loc: {
                    start: { line: 1, column: 0 },
                    end:   { line: 2, column: 3 },
                },
                children: [
                    {
                        type: "Str",
                        value: "\n",
                        raw: "\n",
                        range: [0, 1],
                        loc: {
                            start: { line: 1, column: 0 },
                            end:   { line: 2, column: 0 },
                        },
                    },
                    {
                        type: "Str",
                        value: "いろは",
                        raw: "いろは",
                        range: [1, 4],
                        loc: {
                            start: { line: 2, column: 0 },
                            end:   { line: 2, column: 3 },
                        },
                    }
                ],
            };

            replace_node_for_japanese( paragraph );

            expect( paragraph.children ).toStrictEqual( [
                {
                    type: "Html",
                    value: "<span/>",
                    raw: "\n",
                    range: [0, 1],
                    loc: {
                        start: { line: 1, column: 0 },
                        end:   { line: 2, column: 0 },
                    },
                },
                {
                    type: "Str",
                    value: "いろは",
                    raw: "いろは",
                    range: [1, 4],
                    loc: {
                        start: { line: 2, column: 0 },
                        end:   { line: 2, column: 3 },
                    },
                }
            ] );
        } );

        test( "newline+space+en", () => {

            const paragraph: TxtParagraphNode = {
                type: "Paragraph",
                raw: "\n \t abc",
                range: [0, 7],
                loc: {
                    start: { line: 1, column: 0 },
                    end:   { line: 2, column: 3 },
                },
                children: [
                    {
                        type: "Str",
                        value: "\n",
                        raw: "\n",
                        range: [0, 1],
                        loc: {
                            start: { line: 1, column: 0 },
                            end:   { line: 2, column: 0 },
                        },
                    },
                    {
                        type: "Str",
                        value: " \t ",
                        raw: " \t ",
                        range: [1, 4],
                        loc: {
                            start: { line: 2, column: 0 },
                            end:   { line: 2, column: 3 },
                        },
                    },
                    {
                        type: "Str",
                        value: "abc",
                        raw: "abc",
                        range: [1, 7],
                        loc: {
                            start: { line: 2, column: 3 },
                            end:   { line: 2, column: 6 },
                        },
                    }
                ],
            };

            replace_node_for_japanese( paragraph );

            expect( paragraph.children ).toStrictEqual( [
                {
                    type: "Str",
                    value: "\n",
                    raw: "\n",
                    range: [0, 1],
                    loc: {
                        start: { line: 1, column: 0 },
                        end:   { line: 2, column: 0 },
                    },
                },
                {
                    type: "Str",
                    value: " \t ",
                    raw: " \t ",
                    range: [1, 4],
                    loc: {
                        start: { line: 2, column: 0 },
                        end:   { line: 2, column: 3 },
                    },
                },
                {
                    type: "Str",
                    value: "abc",
                    raw: "abc",
                    range: [1, 7],
                    loc: {
                        start: { line: 2, column: 3 },
                        end:   { line: 2, column: 6 },
                    },
                }
            ] );
        } );

        test( "newline+space+ja", () => {

            const paragraph: TxtParagraphNode = {
                type: "Paragraph",
                raw: "\n \t いろは",
                range: [0, 7],
                loc: {
                    start: { line: 1, column: 0 },
                    end:   { line: 2, column: 3 },
                },
                children: [
                    {
                        type: "Str",
                        value: "\n",
                        raw: "\n",
                        range: [0, 1],
                        loc: {
                            start: { line: 1, column: 0 },
                            end:   { line: 2, column: 0 },
                        },
                    },
                    {
                        type: "Str",
                        value: " \t ",
                        raw: " \t ",
                        range: [1, 4],
                        loc: {
                            start: { line: 2, column: 0 },
                            end:   { line: 2, column: 3 },
                        },
                    },
                    {
                        type: "Str",
                        value: "いろは",
                        raw: "いろは",
                        range: [1, 7],
                        loc: {
                            start: { line: 2, column: 3 },
                            end:   { line: 2, column: 6 },
                        },
                    }
                ],
            };

            replace_node_for_japanese( paragraph );

            expect( paragraph.children ).toStrictEqual( [
                {
                    type: "Html",
                    value: "<span/>",
                    raw: "\n \t ",
                    range: [0, 4],
                    loc: {
                        start: { line: 1, column: 0 },
                        end:   { line: 2, column: 3 },
                    },
                },
                {
                    type: "Str",
                    value: "いろは",
                    raw: "いろは",
                    range: [1, 7],
                    loc: {
                        start: { line: 2, column: 3 },
                        end:   { line: 2, column: 6 },
                    },
                }
            ] );
        } );

    } );

} );
