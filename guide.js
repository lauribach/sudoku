// Lektionen zu jedem Level. Jeder Teil nennt eine Technik; walk() erklärt dazu eine echte Stellung mit ihren Zahlen.
const NAMES_DE = {
  'Full House': 'Letztes freies Feld', 'Naked Single': 'Nackter Einer', 'Hidden Single': 'Versteckter Einer', 'Locked Candidates': 'Gebundene Kandidaten',
  'Naked Pair': 'Nacktes Paar', 'Hidden Pair': 'Verstecktes Paar', 'Naked Triple': 'Nacktes Tripel', 'Hidden Triple': 'Verstecktes Tripel',
  'ALS-XZ': 'Fast gebundene Mengen', 'Naked Quad': 'Nacktes Quadrupel', 'Hidden Quad': 'Verstecktes Quadrupel', 'Swordfish': 'Schwertfisch',
};
const techName = t => NAMES_DE[t] ? `${t} (${NAMES_DE[t]})` : t;

const WORDS = [
  ['Feld', 'Eines der 81 Kästchen. Es enthält am Ende genau eine Ziffer von 1 bis 9.'],
  ['Zeile, Spalte, Block', 'Eine Zeile läuft waagrecht, eine Spalte senkrecht, ein Block ist ein dick umrandetes Quadrat aus 3 mal 3 Feldern. Jedes Feld gehört zu genau einer Zeile, einer Spalte und einem Block.'],
  ['Einheit', 'Sammelwort für Zeile, Spalte oder Block. Es gibt 27 Einheiten. In jeder steht jede Ziffer von 1 bis 9 genau einmal. Aus dieser einen Regel folgen alle Techniken.'],
  ['Notiz', 'Eine kleine Ziffer in einem leeren Feld. Sie bedeutet: Diese Ziffer ist hier noch möglich. Sie bedeutet nicht, dass die Ziffer hier wahrscheinlich ist. Ein anderes Wort dafür ist Kandidat.'],
  ['Notiz streichen', 'Eine Notiz entfernen, weil bewiesen ist, dass die Ziffer dort nicht stehen kann. Bleibt in einem Feld nur eine Notiz übrig, ist das Feld gelöst.'],
  ['Sehen', 'Zwei Felder sehen einander, wenn sie in derselben Zeile, Spalte oder im selben Block liegen. Dann können sie nie dieselbe Ziffer enthalten. Jedes Feld sieht genau 20 andere.'],
  ['Z4S7', 'Das Feld in Zeile 4 und Spalte 7. Z steht für Zeile, S für Spalte. Zeilen zählen von oben nach unten, Spalten von links nach rechts.'],
  ['Block 1 bis 9', 'Blöcke zählen in Leserichtung: oben 1, 2, 3, in der Mitte 4, 5, 6, unten 7, 8, 9. Block 5 ist also genau in der Mitte.'],
];

const GUIDES = [
[{ tech: 'Full House',
  idea: ['In einer Einheit sind acht von neun Feldern ausgefüllt. Für das letzte freie Feld bleibt nur die Ziffer, die in dieser Einheit noch fehlt.', 'Das ist die einfachste Technik im Sudoku. Notizen sind dafür nicht nötig, denn es reicht, die vorhandenen Ziffern abzuzählen.'],
  see: ['Eine Zeile, eine Spalte oder ein Block hat nur noch eine einzige Lücke.', 'Mit eingetragenen Notizen steht in dieser Lücke genau eine kleine Ziffer.'],
  find: ['Zuerst die neun Blöcke ansehen, denn dort fallen Lücken am schnellsten auf.', 'Danach alle Zeilen von oben nach unten durchgehen, dann alle Spalten von links nach rechts.', 'Bei genau einer Lücke von 1 bis 9 durchzählen: Steht die 1 schon da? Die 2? Und so weiter.', 'Die Ziffer, die beim Zählen fehlt, in die Lücke setzen.', 'Sofort die beiden anderen Einheiten dieses Feldes prüfen. Durch die neue Ziffer hat vielleicht auch dort nur noch ein Feld gefehlt.'],
  why: ['Eine Einheit hat neun Felder und braucht neun verschiedene Ziffern. Sind acht Felder mit acht verschiedenen Ziffern belegt, bleiben genau ein Feld und genau eine Ziffer übrig. Die beiden müssen zusammengehören.', 'Beispiel: In einer Zeile stehen 4, 9, 1, 7, 2, 8, 5 und 3. Beim Durchzählen fehlt nur die 6. Also gehört die 6 in die Lücke.'],
  care: ['Nur auf die Blöcke zu achten. Volle Zeilen und besonders volle Spalten werden leicht übersehen.', 'Zu schnell zu zählen. Eine falsche Ziffer am Anfang macht später viele Felder falsch.', 'Bei zwei Lücken zu raten. Full House gilt nur bei genau einer Lücke.'],
  tip: 'Jede gesetzte Ziffer kann in drei Einheiten die nächste Lücke schließen: in ihrer Zeile, ihrer Spalte und ihrem Block. So entsteht oft eine ganze Kette. In diesem Level lässt sich das Rätsel nur mit dieser Technik lösen.' }],

[{ tech: 'Naked Single',
  idea: ['In einem Feld ist nur noch eine einzige Ziffer möglich. Die anderen acht stehen schon in Feldern, die dieses Feld sieht.', 'Die Frage lautet: „Welche Ziffer passt in dieses Feld?“ Der Blick bleibt also auf einem Feld, und die Ziffern werden der Reihe nach geprüft.', 'Nackt heißt der Einer, weil die Notiz ganz allein im Feld steht und keine anderen Notizen sie verdecken.'],
  see: ['Das Feld hat genau eine Notiz.', 'Ohne Notizen: Zeile, Spalte und Block des Feldes enthalten zusammen acht verschiedene Ziffern.'],
  find: ['Ein leeres Feld suchen, um das herum schon viele Ziffern stehen.', 'Alle Ziffern in der Zeile des Feldes merken. Sie scheiden aus.', 'Die Ziffern in der Spalte dazunehmen. Sie scheiden ebenfalls aus.', 'Die Ziffern im Block dazunehmen.', 'Von 1 bis 9 durchgehen: Welche Ziffer kam bisher nicht vor? Ist es genau eine, wird sie gesetzt.', 'Die gesetzte Ziffer aus den Notizen der ganzen Zeile, der ganzen Spalte und des ganzen Blocks streichen.', 'Prüfen, ob dadurch ein anderes Feld nur noch eine Notiz hat. Dort geht es weiter.'],
  why: ['Eine Ziffer darf in Zeile, Spalte und Block jeweils nur einmal vorkommen. Jede Ziffer, die das Feld sieht, ist dort also verboten.', 'Beispiel: In der Zeile stehen 1, 2, 3 und 4. In der Spalte stehen 5 und 6. Im Block stehen 7 und 8. Zusammen sind acht Ziffern verboten, nur die 9 bleibt. Jedes Feld braucht eine Ziffer, also ist es die 9.', 'Keine der drei Einheiten hätte allein gereicht. Erst zusammen schließen sie acht Ziffern aus.'],
  care: ['Nur die Zeile zu prüfen und Spalte oder Block zu vergessen.', 'Ziffern doppelt zu zählen. Steht die 5 in der Zeile und auch in der Spalte, ist trotzdem nur eine Ziffer ausgeschlossen.', 'Nach dem Setzen die Notizen in der Umgebung nicht zu streichen. Dann bleiben neue Einer unsichtbar.'],
  tip: 'Der Knopf „Fill marks“ trägt alle möglichen Notizen ein. Naked Singles sind dann sofort als Felder mit einer einzigen kleinen Ziffer zu sehen. Zum Üben lohnt es sich, sie zuerst ohne Notizen zu suchen.' }],

[{ tech: 'Hidden Single',
  idea: ['Eine Ziffer hat in einer Einheit nur noch einen einzigen möglichen Platz. Sie muss dorthin, auch wenn in dem Feld noch andere Notizen stehen.', 'Die Frage lautet: „Wo kann diese Ziffer in dieser Einheit stehen?“ Der Blick bleibt also auf einer Ziffer, und die Felder werden der Reihe nach geprüft. Beim Naked Single ist es genau umgekehrt.', 'Versteckt heißt der Einer, weil andere Notizen im selben Feld ihn verdecken.'],
  see: ['Eine Notiz kommt in einer Zeile, einer Spalte oder einem Block genau einmal vor.', 'Ohne Notizen: Alle anderen freien Felder der Einheit sind für diese Ziffer gesperrt.'],
  find: ['Eine Ziffer wählen, die schon oft auf dem Brett steht. Bei ihr sind die meisten Felder gesperrt.', 'Einen Block suchen, in dem diese Ziffer noch fehlt.', 'Von jeder gleichen Ziffer außerhalb des Blocks gedanklich eine Linie durch ihre Zeile und ihre Spalte ziehen. Jedes Feld auf einer solchen Linie ist gesperrt.', 'Die freien Felder im Block zählen, die nicht gesperrt sind.', 'Ist es genau eines, gehört die Ziffer dorthin.', 'Das Gleiche für alle neun Blöcke machen, dann zur nächsten Ziffer wechseln.', 'Zum Schluss auch Zeilen und Spalten prüfen: Welche Ziffern fehlen dort, und welche davon hat nur einen Platz?'],
  why: ['Jede Einheit muss jede Ziffer genau einmal enthalten. Sind für eine Ziffer alle Felder bis auf eines gesperrt, bleibt nur dieses eine übrig. Sonst würde die Ziffer in der Einheit fehlen.', 'Beispiel: In Block 1 fehlt die 7. Eine 7 in Zeile 1 sperrt die oberste Reihe des Blocks, eine 7 in Zeile 2 sperrt die mittlere. Unten sind Z3S1 und Z3S2 frei, aber in Spalte 1 steht ebenfalls eine 7. Also gehört die 7 nach Z3S2.', 'Hat Z3S2 daneben noch die Notizen 2 und 5, spielt das keine Rolle. Diese beiden Ziffern finden anderswo Platz, die 7 aber nicht.'],
  care: ['Sich von anderen Notizen im Feld ablenken zu lassen. Entscheidend ist, dass die Ziffer sonst nirgends in der Einheit passt.', 'Zu glauben, die Ziffer müsse in allen drei Einheiten einmalig sein. Eine einzige Einheit genügt.', 'Ein gesperrtes Feld zu übersehen, weil die sperrende Ziffer weit entfernt in derselben Spalte steht.'],
  tip: 'In der Ansicht des Spiels hilft Hervorheben: Ist kein Feld ausgewählt, hebt ein Tippen auf eine Ziffer unten alle Vorkommen dieser Ziffer hervor. So sind die Sperrlinien leichter zu sehen. Ein zweites Tippen hebt das wieder auf.' }],

[{ tech: 'Locked Candidates',
  idea: ['Alle möglichen Plätze einer Ziffer in einer Einheit liegen zugleich in einer zweiten Einheit. Die Ziffer ist dadurch an den gemeinsamen Bereich gebunden. Aus dem Rest der zweiten Einheit kann sie gestrichen werden.', 'Das ist die erste Technik, die keine Ziffer setzt. Sie streicht nur Notizen. Das bringt trotzdem weiter, weil danach oft ein Einer sichtbar wird.', 'Ein Block und eine Zeile (oder Spalte) haben immer genau drei Felder gemeinsam. Nur um diese drei Felder geht es.'],
  see: ['Fall 1, vom Block zur Linie: In einem Block stehen alle Notizen einer Ziffer in einer einzigen Zeile oder Spalte.', 'Fall 2, von der Linie zum Block: In einer Zeile oder Spalte stehen alle Notizen einer Ziffer in einem einzigen Block.'],
  find: ['Eine Ziffer wählen und nur ihre Notizen beachten.', 'Einen Block ansehen, in dem diese Notiz nur zwei- oder dreimal vorkommt.', 'Liegen diese Notizen alle in einer Zeile oder alle in einer Spalte?', 'Wenn ja (Fall 1): Der Linie aus dem Block hinaus folgen und die Ziffer dort überall streichen.', 'Danach die Gegenrichtung prüfen: Kommt die Notiz in einer Zeile oder Spalte nur innerhalb eines einzigen Blocks vor?', 'Wenn ja (Fall 2): Die Ziffer aus den übrigen Feldern dieses Blocks streichen.', 'Nach jedem Streichen nach neuen Naked Singles und Hidden Singles suchen.'],
  why: ['Fall 1 mit Zahlen: In Block 1 kann die 5 nur in Z1S1 oder Z1S2 stehen. Welches der beiden Felder es ist, ist noch offen. Eines davon ist es aber sicher, denn Block 1 braucht eine 5. Beide liegen in Zeile 1. Die 5 von Zeile 1 steht also auf jeden Fall in Block 1. In Z1S4 bis Z1S9 kann sie daher nicht mehr stehen.', 'Fall 2 mit Zahlen: In Zeile 4 kann die 8 nur in Z4S4 oder Z4S6 stehen. Beide liegen in Block 5. Die 8 von Zeile 4 ist damit zugleich die 8 von Block 5. Alle anderen Felder in Block 5 verlieren die 8.', 'Das Besondere daran: Es ist nicht bekannt, wo die Ziffer steht, und trotzdem ist sicher, wo sie nicht steht.'],
  care: ['Eine weitere Notiz derselben Ziffer im Block zu übersehen. Liegt auch nur eine außerhalb der Linie, gilt die Technik nicht.', 'In der falschen Einheit zu streichen. Gestrichen wird immer in der zweiten Einheit, außerhalb des gemeinsamen Bereichs.', 'Die Notizen im gemeinsamen Bereich zu löschen. Sie bleiben stehen, denn eine davon ist richtig.'],
  tip: 'Diese Technik braucht vollständige Notizen. Fehlt irgendwo eine Notiz, sieht ein Muster gültig aus, das keines ist. Am sichersten ist es, mit „Fill marks“ zu beginnen und danach nur zu streichen.' }],

[{ tech: 'Naked Pair',
  idea: ['Zwei Felder derselben Einheit enthalten genau dieselben zwei Notizen und sonst nichts. Die beiden Ziffern sind damit für diese zwei Felder reserviert.', 'Welche Ziffer in welches Feld kommt, ist noch offen. Für alle anderen Felder der Einheit steht aber fest, dass sie keine der beiden Ziffern enthalten.'],
  see: ['Zwei Felder mit je genau zwei Notizen.', 'Die Notizen sind in beiden Feldern gleich, zum Beispiel 2 7 und 2 7.', 'Beide Felder liegen in derselben Zeile, Spalte oder im selben Block.'],
  find: ['Alle Felder suchen, die genau zwei Notizen haben.', 'Bei jedem davon Zeile, Spalte und Block nach einem zweiten Feld mit denselben zwei Notizen absuchen.', 'Die Einheit bestimmen, in der beide Felder liegen.', 'Beide Ziffern aus allen anderen Feldern dieser Einheit streichen.', 'Prüfen, ob die beiden Felder noch eine zweite Einheit teilen. Liegen sie zum Beispiel in derselben Zeile und im selben Block, wird in beiden gestrichen.', 'Felder ansehen, in denen gestrichen wurde: Ist dort nur noch eine Notiz übrig?'],
  why: ['Feld A und Feld B haben beide die Notizen 2 und 7. Es gibt nur zwei Möglichkeiten: A ist 2 und B ist 7, oder A ist 7 und B ist 2.', 'In beiden Fällen sind die 2 und die 7 der Einheit in A und B verbraucht. Ein drittes Feld mit einer 2 oder 7 würde die Ziffer in der Einheit doppelt enthalten.', 'Gegenprobe: Stünde die 2 in einem anderen Feld der Einheit, könnten A und B beide nur noch 7 sein. Zweimal die 7 in einer Einheit ist verboten.'],
  care: ['Felder mit ungleichen Notizen zu nehmen. 2 7 und 2 7 9 sind kein Naked Pair.', 'Zwei Felder zu nehmen, die einander nicht sehen. Ohne gemeinsame Einheit gibt es kein Paar.', 'Die Notizen im Paar selbst zu streichen. Gestrichen wird nur in den anderen Feldern.'],
  tip: 'Naked Pairs sind das leichteste Muster mit mehreren Feldern. Es lohnt sich, nach jeder Runde Streichen kurz nach neuen Feldern mit genau zwei Notizen zu schauen.' },
 { tech: 'Hidden Pair',
  idea: ['Zwei Ziffern passen in einer Einheit nur noch in dieselben zwei Felder. Diese Felder sind damit für die beiden Ziffern reserviert, und alle anderen Notizen darin können weg.', 'Versteckt heißt das Paar, weil in den zwei Feldern noch weitere Notizen stehen.'],
  see: ['Zwei Ziffern kommen als Notiz in der Einheit jeweils genau zweimal vor.', 'Beide stehen in denselben zwei Feldern.'],
  find: ['Eine Einheit mit mehreren leeren Feldern wählen.', 'Für jede fehlende Ziffer zählen, in wie vielen Feldern sie als Notiz steht.', 'Die Ziffern merken, die genau zweimal vorkommen.', 'Vergleichen: Stehen zwei dieser Ziffern in genau denselben zwei Feldern?', 'Wenn ja, in diesen zwei Feldern alle anderen Notizen streichen.', 'Aus dem Hidden Pair ist jetzt ein Naked Pair geworden. Deshalb prüfen, ob die beiden Felder noch eine andere Einheit teilen, in der sich ebenfalls streichen lässt.'],
  why: ['In einem Block passen 3 und 8 nur in die Felder A und B. A hat die Notizen 1 3 8, B hat 3 5 8.', 'Die 3 muss in A oder B stehen. Die 8 ebenfalls. Zwei Ziffern belegen zwei Felder, also sind A und B damit voll.', 'Wäre A stattdessen die 1, bliebe für 3 und 8 zusammen nur noch Feld B. In ein Feld passt aber nur eine Ziffer. Also ist die 1 in A unmöglich, genauso wie die 5 in B.'],
  care: ['Naked Pair und Hidden Pair zu verwechseln. Beim Naked Pair wird in den anderen Feldern gestrichen, beim Hidden Pair in den zwei Feldern selbst.', 'Die Zählung nur in einem Teil der Einheit zu machen. Kommt eine der Ziffern noch in einem dritten Feld vor, gilt das Muster nicht.'],
  tip: 'Zum Suchen eine Ziffer unten antippen, wenn kein Feld ausgewählt ist. Ihre Notizen werden fett. So lassen sich die Vorkommen in einem Block schnell zählen.' }],

[{ tech: 'Naked Triple',
  idea: ['Drei Felder einer Einheit enthalten zusammen nur drei verschiedene Ziffern als Notizen. Diese drei Ziffern sind für die drei Felder reserviert.', 'Es ist dieselbe Überlegung wie beim Naked Pair, nur mit einem Feld und einer Ziffer mehr.'],
  see: ['Drei Felder mit je zwei oder drei Notizen in derselben Einheit.', 'Alle Notizen zusammengezählt ergeben genau drei verschiedene Ziffern.'],
  find: ['In einer Einheit alle Felder mit zwei oder drei Notizen heraussuchen.', 'Mit einem Feld beginnen und seine Ziffern merken, zum Beispiel 1 und 2.', 'Ein zweites Feld dazunehmen, das höchstens eine neue Ziffer bringt, zum Beispiel 2 3. Gemerkt sind jetzt 1, 2 und 3.', 'Ein drittes Feld suchen, das nur Ziffern aus dieser Sammlung enthält, zum Beispiel 1 3.', 'Die drei Ziffern aus allen anderen Feldern der Einheit streichen.', 'Prüfen, ob alle drei Felder auch in einer zweiten Einheit liegen. Dann dort ebenfalls streichen.'],
  why: ['Drei Felder brauchen drei verschiedene Ziffern. Zur Auswahl stehen genau drei. Also kommt jede davon in einem der drei Felder vor, egal in welcher Reihenfolge.', 'Würde eine der drei Ziffern in einem anderen Feld der Einheit stehen, blieben für drei Felder nur noch zwei Ziffern. Das geht nicht auf.'],
  care: ['Zu erwarten, dass jedes Feld alle drei Ziffern zeigt. Auch 1 2, 2 3 und 1 3 sind ein vollständiges Naked Triple.', 'Ein Feld mit einer vierten Ziffer mitzuzählen. Eine einzige fremde Notiz zerstört das Muster.'],
  tip: 'Einheiten mit fünf bis sieben leeren Feldern lohnen sich am meisten. Bei nur vier leeren Feldern bleibt nach dem Tripel ein einziges Feld übrig, und das ist meist schon vorher als Einer zu erkennen.' },
 { tech: 'Hidden Triple',
  idea: ['Drei Ziffern passen in einer Einheit nur noch in dieselben drei Felder. Alle anderen Notizen in diesen drei Feldern können gestrichen werden.'],
  see: ['Drei Ziffern kommen als Notiz in der Einheit nur zwei- oder dreimal vor.', 'Alle ihre Plätze zusammen sind genau drei Felder.'],
  find: ['In einer Einheit für jede fehlende Ziffer zählen, wie oft sie als Notiz vorkommt.', 'Nur Ziffern mit zwei oder drei Vorkommen behalten.', 'Drei solche Ziffern suchen, deren Plätze sich zu genau drei Feldern überdecken.', 'In diesen drei Feldern alle übrigen Notizen streichen.'],
  why: ['Die drei Ziffern müssen in der Einheit untergebracht werden, und nur drei Felder kommen dafür infrage. Jedes dieser Felder nimmt genau eine davon auf.', 'Bekäme eines der Felder eine fremde Ziffer, müssten sich drei Ziffern zwei Felder teilen. Das ist unmöglich.'],
  care: ['Zu verlangen, dass jede Ziffer in allen drei Feldern steht. Zwei Plätze pro Ziffer können reichen.', 'In den anderen Feldern der Einheit zu streichen. Beim versteckten Muster wird nur in den drei Feldern selbst gestrichen.'],
  tip: 'Versteckte Tripel sind schwer zu sehen. Hilfreich ist die Gegenseite: Hat eine Einheit sechs leere Felder und drei davon bilden ein verstecktes Tripel, dann bilden die anderen drei ein nacktes. Beide Wege streichen dieselben Notizen, und das nackte Muster ist meist leichter zu finden.' },
 { tech: 'Naked Quad',
  idea: ['Vier Felder einer Einheit enthalten zusammen nur vier verschiedene Ziffern. Diese vier Ziffern können aus allen anderen Feldern der Einheit gestrichen werden.'],
  see: ['Vier Felder mit je zwei, drei oder vier Notizen in derselben Einheit.', 'Zusammen kommen darin genau vier verschiedene Ziffern vor.'],
  find: ['Eine Einheit mit vielen leeren Feldern wählen, am besten sieben oder mehr.', 'Felder mit wenigen Notizen heraussuchen.', 'Wie beim Tripel eine Ziffernsammlung aufbauen, diesmal mit höchstens vier Ziffern.', 'Passen vier Felder vollständig in diese Sammlung, die vier Ziffern überall sonst in der Einheit streichen.'],
  why: ['Vier Felder brauchen vier verschiedene Ziffern, und genau vier stehen zur Auswahl. Alle vier werden dort verbraucht, für den Rest der Einheit bleibt keine davon übrig.'],
  care: ['Zu lange danach zu suchen. Naked Quads sind selten. Paare und Tripel zuerst prüfen.'],
  tip: 'Es gibt auch das Hidden Quad: vier Ziffern, die nur in vier Felder passen. Diese vier Felder verlieren dann alle anderen Notizen. Es kommt so selten vor, dass meist das nackte Gegenstück in derselben Einheit leichter zu finden ist.' }],

[{ tech: 'X-Wing',
  idea: ['Eine Ziffer hat in zwei Zeilen jeweils genau zwei mögliche Plätze, und diese liegen in denselben zwei Spalten. Die vier Felder bilden die Ecken eines Rechtecks.', 'Aus den beiden Spalten kann die Ziffer dann überall sonst gestrichen werden.', 'Der Name kommt vom X: Die Ziffer steht am Ende immer in zwei gegenüberliegenden Ecken, also auf einer der beiden Diagonalen des Rechtecks.', 'Bisher ging es immer um eine einzige Einheit. Ab hier arbeiten mehrere Zeilen und Spalten zusammen.'],
  see: ['Es geht um eine einzige Ziffer. Alle anderen Notizen sind unwichtig.', 'Zwei Zeilen enthalten diese Ziffer je genau zweimal als Notiz.', 'Die Plätze liegen genau untereinander, also in denselben zwei Spalten.', 'Das Muster gibt es auch gedreht: zwei Spalten mit je zwei Plätzen in denselben zwei Zeilen.'],
  find: ['Eine Ziffer wählen und alle ihre Notizen hervorheben.', 'Zeile für Zeile zählen, wie oft die Notiz vorkommt. Zeilen mit genau zwei Vorkommen merken, zusammen mit den Spalten.', 'Zwei gemerkte Zeilen suchen, bei denen beide Spalten gleich sind.', 'In diesen beiden Spalten die Ziffer in allen anderen Zeilen streichen. Die vier Ecken bleiben stehen.', 'Danach dasselbe mit vertauschten Rollen: Spalten mit genau zwei Vorkommen suchen, die in denselben zwei Zeilen liegen, und in diesen Zeilen streichen.', 'Mit der nächsten Ziffer wiederholen.'],
  why: ['Angenommen, die Ziffer ist 4, die Zeilen sind 2 und 6, die Spalten sind 3 und 8.', 'Fall 1: In Zeile 2 steht die 4 in Spalte 3. Dann ist Spalte 3 für Zeile 6 gesperrt, und dort muss die 4 in Spalte 8 stehen.', 'Fall 2: In Zeile 2 steht die 4 in Spalte 8. Dann ist Spalte 8 für Zeile 6 gesperrt, und dort muss die 4 in Spalte 3 stehen.', 'Einen dritten Fall gibt es nicht. In beiden Fällen hat Spalte 3 ihre 4 und Spalte 8 ihre 4, und immer in Zeile 2 oder 6. Jede weitere 4 in diesen Spalten wäre doppelt.'],
  care: ['Eine dritte Notiz der Ziffer in einer der beiden Zeilen zu übersehen. Dann gilt das Muster nicht.', 'In der falschen Richtung zu streichen. Werden zwei Zeilen mit je zwei Plätzen gefunden, wird in den Spalten gestrichen. Bei zwei Spalten wird in den Zeilen gestrichen.', 'Zu glauben, auch die Spalten dürften nur zwei Notizen haben. Gerade die zusätzlichen Notizen dort sind die, die wegfallen.'],
  tip: 'Unten eine Ziffer antippen, wenn kein Feld ausgewählt ist: Alle Notizen dieser Ziffer werden fett, und das Rechteck ist viel leichter zu erkennen. Mit eingeschaltetem Pencil lässt sie sich danach durch Antippen der Felder direkt streichen.' }],

[{ tech: 'Swordfish',
  idea: ['Der Swordfish ist ein X-Wing mit drei Zeilen und drei Spalten. In drei Zeilen passt eine Ziffer nur in dieselben drei Spalten.', 'Aus diesen drei Spalten kann die Ziffer in allen anderen Zeilen gestrichen werden.'],
  see: ['Es geht wieder nur um eine einzige Ziffer.', 'Drei Zeilen enthalten sie je zwei- oder dreimal als Notiz.', 'Alle diese Plätze zusammen liegen in genau drei Spalten.', 'Auch hier gibt es die gedrehte Form mit drei Spalten und drei Zeilen.'],
  find: ['Eine Ziffer wählen und ihre Notizen hervorheben.', 'Alle Zeilen merken, in denen sie zwei- oder dreimal vorkommt, jeweils mit den Spalten. Zum Beispiel: Zeile 1 mit Spalten 2 und 5, Zeile 4 mit 5 und 9, Zeile 8 mit 2 und 9.', 'Drei Zeilen suchen, deren Spalten zusammen nur drei verschiedene ergeben. Im Beispiel sind es 2, 5 und 9.', 'In diesen drei Spalten die Ziffer in allen anderen Zeilen streichen.', 'Danach mit vertauschten Rollen von Zeilen und Spalten suchen.'],
  why: ['Jede der drei Zeilen braucht die Ziffer genau einmal, und zwar in einer der drei Spalten.', 'Zwei Zeilen können nicht dieselbe Spalte benutzen, sonst stünde die Ziffer dort doppelt. Drei Zeilen belegen also drei verschiedene Spalten, und damit alle drei.', 'Jede der drei Spalten hat ihre Ziffer folglich in einer dieser drei Zeilen. In den übrigen sechs Zeilen ist in diesen Spalten kein Platz mehr dafür.'],
  care: ['Neun volle Ecken zu erwarten. Oft sind es nur sechs oder sieben Felder, weil einzelne Zeilen nur zwei Plätze haben.', 'Eine Zeile mit einem Platz in einer vierten Spalte mitzunehmen.', 'Den X-Wing zu überspringen. Er ist einfacher und wird deshalb zuerst geprüft.'],
  tip: 'Es hilft, die Spaltennummern aufzuschreiben, etwa „1: 2 5“, „4: 5 9“, „8: 2 9“. In dieser Liste fällt das gemeinsame Trio viel schneller auf als auf dem Brett.' },
 { tech: 'XY-Wing',
  idea: ['Drei Felder mit je genau zwei Notizen arbeiten zusammen. X, Y und Z stehen dabei für drei verschiedene Ziffern.', 'Das mittlere Feld heißt Angelpunkt und hat die Notizen X und Y. Die beiden anderen heißen Flügel. Der eine Flügel hat X und Z, der andere Y und Z.', 'Einer der beiden Flügel ist immer Z. Jedes Feld, das beide Flügel sieht, kann daher nicht Z sein.'],
  see: ['Drei Felder mit je genau zwei Notizen.', 'Zusammen kommen genau drei Ziffern vor, jede davon in genau zwei der drei Felder. Beispiel: 3 5, 3 8 und 5 8.', 'Der Angelpunkt sieht beide Flügel.'],
  find: ['Alle Felder mit genau zwei Notizen suchen.', 'Eines davon als Angelpunkt annehmen, zum Beispiel 3 5. Dann ist X = 3 und Y = 5.', 'Unter den Feldern, die der Angelpunkt sieht, einen ersten Flügel mit X und einer neuen Ziffer suchen, zum Beispiel 3 8. Die neue Ziffer ist Z = 8.', 'Einen zweiten Flügel mit Y und derselben Ziffer Z suchen, hier 5 8. Auch er muss vom Angelpunkt gesehen werden.', 'Alle Felder bestimmen, die beide Flügel zugleich sehen.', 'In diesen Feldern Z streichen.', 'Gibt es kein solches Feld mit der Notiz Z, bringt dieses Muster nichts. Dann den nächsten Angelpunkt probieren.'],
  why: ['Der Angelpunkt hat nur zwei Möglichkeiten, X oder Y.', 'Fall 1: Der Angelpunkt ist X. Der erste Flügel sieht ihn und kann nicht mehr X sein. Ihm bleibt nur Z.', 'Fall 2: Der Angelpunkt ist Y. Der zweite Flügel sieht ihn und kann nicht mehr Y sein. Ihm bleibt nur Z.', 'In jedem Fall ist mindestens ein Flügel Z. Ein Feld, das beide Flügel sieht, sieht also sicher ein Z und kann selbst keines sein.'],
  care: ['Drei Felder zu nehmen, bei denen der Angelpunkt einen Flügel nicht sieht.', 'X oder Y zu streichen. Gestrichen wird nur Z, die gemeinsame Ziffer der Flügel.', 'In Feldern zu streichen, die nur einen Flügel sehen. Dieser Flügel könnte gerade der sein, der nicht Z ist.', 'Zu verlangen, dass die Flügel einander sehen. Das ist nicht nötig.'],
  tip: 'Liegt ein Flügel im selben Block wie der Angelpunkt und der andere in derselben Zeile oder Spalte, gibt es meist mehrere Felder, die beide Flügel sehen. Diese Anordnung zuerst zu suchen, lohnt sich.' }],

[{ tech: 'XYZ-Wing',
  idea: ['Der XYZ-Wing ist ein XY-Wing, bei dem auch der Angelpunkt die Ziffer Z enthält. X, Y und Z stehen für drei verschiedene Ziffern.', 'Der Angelpunkt hat drei Notizen: X, Y und Z. Ein Flügel hat X und Z, der andere Y und Z.', 'Eines dieser drei Felder ist immer Z. Jedes Feld, das alle drei sieht, kann daher nicht Z sein.'],
  see: ['Ein Feld mit genau drei Notizen, zum Beispiel 2 6 9.', 'Zwei Felder mit genau zwei Notizen, die beide aus diesen drei Ziffern bestehen, aber verschieden sind, zum Beispiel 2 9 und 6 9.', 'Der Angelpunkt sieht beide Flügel. Ein Flügel liegt im selben Block wie der Angelpunkt, der andere in derselben Zeile oder Spalte außerhalb des Blocks.'],
  find: ['Ein Feld mit genau drei Notizen als Angelpunkt wählen, zum Beispiel 2 6 9.', 'Im selben Block ein Feld mit zwei dieser drei Ziffern suchen, zum Beispiel 2 9.', 'In der Zeile oder Spalte des Angelpunkts, außerhalb des Blocks, ein Feld mit einer anderen Zweierauswahl suchen, zum Beispiel 6 9.', 'Die Ziffer bestimmen, die beide Flügel gemeinsam haben. Das ist Z, hier die 9.', 'Die Felder suchen, die alle drei sehen. Sie liegen im Block des Angelpunkts und zugleich auf der Linie zum äußeren Flügel. Es sind höchstens zwei.', 'Dort Z streichen.'],
  why: ['Der Angelpunkt hat drei Möglichkeiten.', 'Fall 1: Er ist X. Dann kann der Flügel mit X und Z nicht X sein und ist Z.', 'Fall 2: Er ist Y. Dann kann der Flügel mit Y und Z nicht Y sein und ist Z.', 'Fall 3: Er ist selbst Z.', 'In jedem Fall ist eines der drei Felder Z. Ein Feld, das alle drei sieht, sieht also sicher ein Z und kann selbst keines sein.'],
  care: ['Wie beim XY-Wing nur auf die Flügel zu achten. Hier muss das Feld auch den Angelpunkt sehen, denn in Fall 3 ist nur dieser Z.', 'Zwei gleiche Flügel zu nehmen, zum Beispiel zweimal 2 9. Dann ist Fall 2 nicht abgedeckt.', 'Weit entfernte Felder zu prüfen. Streichungen gibt es nur im Block des Angelpunkts.'],
  tip: 'Am schnellsten geht die Suche über Felder mit genau drei Notizen. Zuerst im Block nach einem passenden Zweierfeld schauen und nur bei einem Treffer die Zeile und die Spalte prüfen.' }],

[{ tech: 'ALS-XZ',
  idea: ['Ein Almost Locked Set, kurz ALS, ist eine Gruppe von Feldern in einer Einheit, die zusammen genau eine Ziffer mehr als Felder hat. Beispiele: ein Feld mit 2 Ziffern, zwei Felder mit 3 Ziffern, drei Felder mit 4 Ziffern.', 'Zum Vergleich: Beim Naked Pair oder Naked Triple sind es gleich viele Ziffern wie Felder. Diese Ziffern sind dort fix. Einem ALS fehlt dazu nur ein Schritt: Fällt eine seiner Ziffern weg, sind alle übrigen fix.', 'Für ALS-XZ braucht es zwei solche Mengen, A und B, und zwei Ziffern. X ist die Verbindungsziffer: Sie kann nur in einer der beiden Mengen stehen. Z ist die Ziffer, die gestrichen wird.', 'Eine der beiden Mengen verliert also X und muss dann Z enthalten. Jedes Feld, das alle Z in A und B sieht, kann daher nicht Z sein.'],
  see: ['Zwei Gruppen A und B ohne gemeinsames Feld. Jede liegt in einer Einheit und hat eine Ziffer mehr als Felder.', 'Beide Gruppen haben mindestens zwei Ziffern gemeinsam: X und Z.', 'Jedes Feld mit X in A sieht jedes Feld mit X in B.', 'Außerhalb der Gruppen gibt es ein Feld mit der Notiz Z, das alle Felder mit Z in A und in B sieht.'],
  find: ['Mit den kleinsten Gruppen beginnen: Jedes Feld mit genau zwei Notizen ist schon ein ALS.', 'Danach in jeder Einheit zwei Felder suchen, die zusammen nur drei Ziffern haben, dann drei Felder mit vier Ziffern.', 'Zwei Gruppen vergleichen, die mindestens zwei Ziffern gemeinsam haben.', 'Für jede gemeinsame Ziffer prüfen, ob alle ihre Felder in A alle ihre Felder in B sehen. Ist das so, ist diese Ziffer X.', 'Jede andere gemeinsame Ziffer kann Z sein.', 'Felder außerhalb von A und B suchen, die alle Z in A und alle Z in B sehen.', 'Dort Z streichen.'],
  why: ['X kann nicht in beiden Mengen stehen, weil die Felder mit X einander sehen. Mindestens eine Menge hat also kein X.', 'Fall 1: X steht nicht in A. A hatte eine Ziffer mehr als Felder. Ohne X sind es gleich viele, also wird jede übrige Ziffer gebraucht, auch Z. In A steht ein Z.', 'Fall 2: X steht in A. Dann steht X nicht in B. Mit derselben Überlegung steht in B ein Z.', 'In jedem Fall steht in A oder in B ein Z. Ein Feld, das alle möglichen Plätze dafür sieht, kann selbst kein Z sein.', 'Mit Zahlen: A besteht aus Z2S1 mit 1 4 und Z2S5 mit 1 4 7. B besteht aus Z8S2 mit 4 9 und Z8S5 mit 7 9. X ist die 7, denn Z2S5 und Z8S5 sehen einander in Spalte 5. Z ist die 4. Das Feld Z2S2 sieht Z2S1, Z2S5 und Z8S2, also alle Plätze der 4. Dort fällt die 4 weg.'],
  care: ['X und Z zu verwechseln. Gestrichen wird Z, nicht X.', 'Nur ein Feld mit X zu prüfen. Alle Felder mit X in A müssen alle Felder mit X in B sehen.', 'In einem Feld zu streichen, das nur einen Teil der Z sieht. Es muss alle Z in beiden Mengen sehen.', 'Falsch zu zählen. Zwei Felder mit vier Ziffern sind kein ALS, denn dort sind es zwei Ziffern zu viel.'],
  tip: 'Der XY-Wing ist ein Sonderfall davon: Der Angelpunkt und ein Flügel bilden zusammen ein ALS aus zwei Feldern, der andere Flügel eines aus einem Feld. Wer den XY-Wing sicher erkennt, beginnt am besten dort und vergrößert die Gruppen Schritt für Schritt.' }],
];

// Erklärt eine Stellung Schritt für Schritt mit ihren echten Zahlen. e = { vals, k, s }
function walk({ vals, k, s }) {
  const S = Sudoku, N = S.cellName, L = S.list, U = S.unitName, D = m => L(S.digits(m)), out = [];
  const shared = (a, b) => { const u = S.CELL_UNITS[a].find(x => S.CELL_UNITS[b].includes(x)); return `${N(b)} (${U(u)})`; };
  const cuts = () => s.elim.forEach(([c, m]) => {
    const rest = k[c] & ~m;
    out.push(`In ${N(c)} ${S.COUNT[m] > 1 ? 'fallen' : 'fällt'} ${D(m)} weg. Übrig ${S.COUNT[rest] > 1 ? 'bleiben' : 'bleibt'} ${D(rest)}${S.COUNT[rest] === 1 ? ', das Feld ist damit gelöst' : ''}.`);
  });
  const spots = (u, bit) => S.UNITS[u].filter(c => k[c] & bit);
  if (s.place) {
    const [c, d] = s.place, u = s.units[0];
    if (s.tech === 'Full House') {
      out.push(`In ${U(u)} ist nur noch ${N(c)} frei.`, `Schon vorhanden sind dort ${L(S.UNITS[u].map(x => vals[x]).filter(Boolean).sort())}.`, `Beim Zählen von 1 bis 9 fehlt nur die ${d}.`);
    } else if (s.tech === 'Naked Single') {
      const seen = new Set();
      S.CELL_UNITS[c].forEach(x => {
        const all = [...new Set(S.UNITS[x].map(y => vals[y]).filter(Boolean))].sort(), fresh = all.filter(y => !seen.has(y));
        all.forEach(y => seen.add(y));
        out.push(!all.length ? `In ${U(x)} steht noch keine Ziffer.` : `In ${U(x)} ${all.length > 1 ? 'stehen' : 'steht'} ${L(all)}. ${fresh.length ? `Neu ausgeschlossen: ${L(fresh)}.` : 'Das schließt nichts Neues aus.'}`);
      });
      out.push(`Zusammen sind das acht verschiedene Ziffern. Nur die ${d} kommt nicht vor.`);
    } else {
      const free = S.UNITS[u].filter(x => !vals[x] && x !== c), by = new Map();
      out.push(`In ${U(u)} fehlt die ${d} noch. Freie Felder sind ${L([...free, c].sort((a, b) => a - b).map(N))}.`);
      free.forEach(x => { const p = S.PEERS[x].find(y => vals[y] === d); by.set(p, [...(by.get(p) || []), x]); });
      by.forEach((xs, p) => out.push(`Die ${d} in ${N(p)} sperrt ${L(xs.map(N))}.`));
      out.push(`Nur ${N(c)} ist nicht gesperrt. Dort ${S.COUNT[k[c]] > 1 ? `stehen zwar die Notizen ${D(k[c])}, aber die ${d} hat sonst keinen Platz` : `passt die ${d}`}.`);
    }
    out.push(`Also kommt die ${d} nach ${N(c)}.`);
    return out;
  }
  if (s.als) {
    const { A, B, x, z } = s.als, at = (q, d) => L(q.cells.filter(c => k[c] & (1 << (d - 1))).map(N));
    const rest = q => D(q.m & ~(1 << (x - 1))), n = q => q.cells.length > 1 ? `${q.cells.length} Felder` : 'ein Feld';
    [['A', A], ['B', B]].forEach(([name, q]) => out.push(`Menge ${name}${q.cells.length > 1 ? ` liegt in ${U(q.u)}` : ' ist ein einzelnes Feld'}: ${q.cells.map(c => `${N(c)} hat ${D(k[c])}`).join('; ')}. Das ${q.cells.length > 1 ? 'sind' : 'ist'} ${n(q)} mit ${q.cells.length + 1} Ziffern: ${D(q.m)}.`));
    out.push(`X ist die ${x}. In A steht sie in ${at(A, x)}, in B in ${at(B, x)}. Diese Felder sehen einander über die Mengen hinweg, also kann die ${x} nur in einer der beiden Mengen stehen.`,
      `Fall 1: Die ${x} steht nicht in A. Dann ${A.cells.length > 1 ? 'bleiben' : 'bleibt'} für A nur ${rest(A)}. In A steht also sicher eine ${z}.`,
      `Fall 2: Die ${x} steht in A. Dann steht sie nicht in B, und für B ${B.cells.length > 1 ? 'bleiben' : 'bleibt'} nur ${rest(B)}. In B steht also sicher eine ${z}.`,
      `Z ist damit die ${z}. Ihre möglichen Plätze sind ${at(A, z)} in A und ${at(B, z)} in B.`,
      `${L(s.elim.map(e => N(e[0])))} ${s.elim.length > 1 ? 'sehen' : 'sieht'} alle diese Plätze und ${s.elim.length > 1 ? 'können' : 'kann'} deshalb nicht ${z} sein.`);
  } else if (s.tech === 'Locked Candidates') {
    const [u, w] = s.units, d = D(s.mask);
    out.push(`In ${U(u)} kann die ${d} nur in ${L(s.cells.map(N))} stehen.`, `Alle diese Felder liegen auch in ${U(w)}.`, `Eines davon wird die ${d}. Damit ist die ${d} von ${U(w)} vergeben, auch wenn das genaue Feld noch offen ist.`);
  } else if (s.tech.startsWith('Naked')) {
    out.push(`In ${U(s.units[0])} haben die Felder diese Notizen: ${s.cells.map(c => `${N(c)} hat ${D(k[c])}`).join('; ')}.`, `Zusammen sind das nur ${s.cells.length} verschiedene Ziffern: ${D(s.mask)}.`, `${s.cells.length} Felder verbrauchen ${s.cells.length} Ziffern. Für die anderen Felder in ${U(s.units[0])} bleibt keine davon übrig.`);
  } else if (s.tech.startsWith('Hidden')) {
    const u = s.units[0];
    S.digits(s.mask).forEach(d => out.push(`Die ${d} passt in ${U(u)} nur in ${L(spots(u, 1 << (d - 1)).map(N))}.`));
    out.push(`Diese ${s.cells.length} Ziffern belegen also genau die Felder ${L(s.cells.map(N))}. Alles andere darin ist unmöglich.`);
  } else if (s.tech === 'X-Wing' || s.tech === 'Swordfish') {
    const n = s.units.length / 2, base = s.units.slice(0, n), cover = s.units.slice(n), d = D(s.mask);
    base.forEach(u => out.push(`In ${U(u)} passt die ${d} nur in ${L(spots(u, s.mask).map(N))}.`));
    out.push(`Alle diese Felder liegen in ${L(cover.map(U))}.`);
    if (n === 2) {
      const at = (b, c) => N(S.UNITS[b].find(x => S.UNITS[c].includes(x))), [a, b] = base, [x, y] = cover;
      out.push(`Fall 1: Die ${d} steht in ${at(a, x)}. Dann steht sie in ${U(b)} in ${at(b, y)}.`, `Fall 2: Die ${d} steht in ${at(a, y)}. Dann steht sie in ${U(b)} in ${at(b, x)}.`, `In beiden Fällen haben ${L(cover.map(U))} ihre ${d} schon.`);
    } else out.push(`Drei Einheiten verteilen ihre ${d} auf drei andere, jede bekommt genau eine. ${L(cover.map(U))} sind damit versorgt.`);
  } else {
    const [p, a, b] = s.cells, z = k[a] & k[b], x = k[a] & ~z, y = k[b] & ~z, three = s.tech === 'XYZ-Wing';
    out.push(`Der Angelpunkt ist ${N(p)} mit ${D(k[p])}.`, `Der erste Flügel ist ${N(a)} mit ${D(k[a])}, der zweite ${N(b)} mit ${D(k[b])}. Der Angelpunkt sieht ${shared(p, a)} und ${shared(p, b)}.`, `Hier ist also X = ${D(x)}, Y = ${D(y)} und Z = ${D(z)}.`,
      `Fall 1: ${N(p)} ist ${D(x)}. Dann ist ${N(a)} die ${D(z)}.`, `Fall 2: ${N(p)} ist ${D(y)}. Dann ist ${N(b)} die ${D(z)}.`);
    if (three) out.push(`Fall 3: ${N(p)} ist selbst die ${D(z)}.`);
    s.elim.forEach(([c]) => out.push(`${N(c)} sieht ${L([...(three ? [p] : []), a, b].map(q => shared(c, q)))} und kann deshalb nicht ${D(z)} sein.`));
  }
  cuts();
  return out;
}
