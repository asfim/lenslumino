<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use SimpleXMLElement;
use ZipArchive;

/** Reads the first sheet of a CSV or XLSX file into rows of strings. */
class SheetReader
{
    private const MAX_XML_BYTES = 40 * 1024 * 1024;

    public function read(UploadedFile $file): array
    {
        return strtolower($file->getClientOriginalExtension()) === 'xlsx'
            ? $this->xlsx($file->getRealPath())
            : $this->csv($file->getRealPath());
    }

    private function csv(string $path): array
    {
        $text = (string) file_get_contents($path);
        $text = preg_replace('/^\xEF\xBB\xBF/', '', $text);
        abort_unless(mb_check_encoding($text, 'UTF-8'), 422, 'Save the file as UTF-8 CSV and try again');

        $firstLine = strtok($text, "\n") ?: '';
        $separator = collect([',', ';', "\t"])->sortByDesc(fn (string $s) => substr_count($firstLine, $s))->first();
        $stream = fopen('php://temp', 'r+');
        fwrite($stream, $text);
        rewind($stream);

        $rows = [];
        while (($row = fgetcsv($stream, null, $separator, '"', '')) !== false) {
            $rows[] = $row;
        }
        fclose($stream);

        return $rows;
    }

    private function xlsx(string $path): array
    {
        $zip = new ZipArchive;
        abort_unless($zip->open($path) === true, 422, 'The Excel file cannot be opened');

        $sheet = $this->part($zip, 'xl/worksheets/sheet1.xml') ?? abort(422, 'No sheet was found in the Excel file');
        $shared = [];
        foreach ($this->part($zip, 'xl/sharedStrings.xml')->si ?? [] as $item) {
            $shared[] = $this->text($item);
        }
        $zip->close();

        $rows = [];
        foreach ($sheet->sheetData->row as $row) {
            $cells = [];
            foreach ($row->c as $cell) {
                $value = match ((string) $cell['t']) {
                    's' => $shared[(int) $cell->v] ?? '',
                    'inlineStr' => $this->text($cell->is),
                    default => (string) $cell->v,
                };
                $cells[$this->column((string) $cell['r'])] = $value;
            }
            if ($cells !== []) {
                $rows[] = array_replace(array_fill(0, max(array_keys($cells)) + 1, ''), $cells);
            }
        }

        return $rows;
    }

    private function part(ZipArchive $zip, string $name): ?SimpleXMLElement
    {
        $info = $zip->statName($name);
        if ($info === false) {
            return null;
        }
        abort_if($info['size'] > self::MAX_XML_BYTES, 422, 'The Excel file is too large');

        return simplexml_load_string((string) $zip->getFromName($name), options: LIBXML_NONET) ?: null;
    }

    private function text(SimpleXMLElement $node): string
    {
        $text = (string) $node->t;
        foreach ($node->r as $run) {
            $text .= $run->t;
        }

        return $text;
    }

    /** "C7" → 2 */
    private function column(string $reference): int
    {
        $index = 0;
        foreach (str_split((string) preg_replace('/[^A-Z]/', '', $reference)) as $letter) {
            $index = $index * 26 + ord($letter) - 64;
        }

        return max(0, $index - 1);
    }
}
