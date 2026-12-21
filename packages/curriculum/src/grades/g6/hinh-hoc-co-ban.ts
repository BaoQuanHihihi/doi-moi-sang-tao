import type { TopicDef } from '../../types'

const r = String.raw

/** Chương “Những hình hình học cơ bản” (Kết nối tri thức 6); góc kề bù, đối đỉnh thuộc lớp 7. */
export const hinhHocCoBan: TopicDef = {
  slug: 'hinh-hoc-co-ban',
  title: 'Điểm, đường thẳng, tia, đoạn thẳng và góc',
  skills: [
    {
      slug: 'diem-duong-thang',
      title: 'Xét điểm thuộc đường thẳng, ba điểm thẳng hàng và đếm số đường thẳng',
      description: r`Dùng kí hiệu $\in$, $\notin$ cho điểm và đường thẳng; nhận biết ba điểm thẳng hàng; đếm số đường thẳng đi qua từng cặp điểm.`,
      examplePattern: r`Cho $5$ điểm, không có ba điểm nào thẳng hàng. Kẻ được bao nhiêu đường thẳng đi qua từng cặp điểm?`,
      errors: [
        {
          slug: 'dem-lap-duong-thang',
          label: 'Đếm mỗi đường thẳng hai lần',
          wrongExample: r`Qua $5$ điểm kẻ được $5 \cdot 4 = 20$ đường thẳng`,
          tip: r`Đường thẳng $AB$ cũng chính là $BA$, nên chia đôi: $\frac{5 \cdot 4}{2} = 10$ đường thẳng.`,
        },
        {
          slug: 'ba-diem-luon-thang-hang',
          label: 'Cho rằng ba điểm bất kì luôn thẳng hàng',
          wrongExample: r`$A$, $B$, $C$ là ba điểm nên thẳng hàng`,
          tip: r`Ba điểm thẳng hàng khi cùng nằm trên một đường thẳng; đặt thước kiểm tra trên hình.`,
        },
      ],
    },
    {
      slug: 'tia',
      title: 'Đọc tên tia, nhận biết hai tia đối nhau, trùng nhau',
      description: r`Đọc, viết tên tia (gốc viết trước); nhận biết hai tia đối nhau, hai tia trùng nhau.`,
      examplePattern: r`Ba điểm $A$, $O$, $B$ thẳng hàng theo thứ tự đó. Kể tên hai tia đối nhau gốc $O$.`,
      errors: [
        {
          slug: 'ten-tia-sai-goc',
          label: 'Viết tên tia không bắt đầu bằng gốc',
          wrongExample: r`Tia gốc $O$ đi qua $A$ được viết là tia $AO$`,
          tip: r`Tên tia luôn viết gốc trước: tia $OA$; tia $AO$ là tia khác, có gốc $A$.`,
        },
        {
          slug: 'tia-doi-khac-goc',
          label: 'Cho rằng hai tia nằm trên một đường thẳng là hai tia đối nhau',
          wrongExample: r`Tia $AB$ và tia $BA$ là hai tia đối nhau`,
          tip: r`Hai tia đối nhau phải chung gốc và tạo thành một đường thẳng; tia $AB$ và tia $BA$ có gốc khác nhau.`,
        },
      ],
    },
    {
      slug: 'do-dai-doan-thang',
      title: 'Tính độ dài đoạn thẳng khi có điểm nằm giữa',
      description: r`Nếu $M$ nằm giữa $A$ và $B$ thì $AM + MB = AB$; dùng đẳng thức này để tính độ dài chưa biết.`,
      examplePattern: r`Điểm $M$ nằm giữa $A$ và $B$, $AB = 9$ cm, $AM = 4$ cm. Tính $MB$.`,
      errors: [
        {
          slug: 'cong-thay-vi-tru',
          label: 'Cộng độ dài thay vì trừ',
          wrongExample: r`$MB = AB + AM = 9 + 4 = 13$ cm`,
          tip: r`Vẽ hình: $MB$ là phần còn lại của $AB$, nên $MB = AB - AM = 5$ cm.`,
        },
        {
          slug: 'khong-xet-diem-nam-giua',
          label: 'Cộng đoạn thẳng khi chưa biết điểm nào nằm giữa',
          wrongExample: r`$AM = 3$ cm, $AB = 5$ cm nên $MB = 2$ cm (đề không cho $M$ nằm giữa $A$ và $B$)`,
          tip: r`Chỉ dùng $AM + MB = AB$ khi $M$ nằm giữa $A$ và $B$; vẽ thử trường hợp $M$ nằm ngoài đoạn $AB$.`,
        },
      ],
    },
    {
      slug: 'trung-diem',
      title: 'Nhận biết và tính toán với trung điểm của đoạn thẳng',
      description: r`$M$ là trung điểm của $AB$ khi $M$ nằm giữa $A$, $B$ và $MA = MB = \frac{AB}{2}$.`,
      examplePattern: r`$M$ là trung điểm của đoạn thẳng $AB$ dài $7$ cm. Tính $MA$.`,
      errors: [
        {
          slug: 'chi-can-hai-doan-bang-nhau',
          label: 'Chỉ cần MA = MB là kết luận M là trung điểm',
          wrongExample: r`$MA = MB = 3$ cm nên $M$ là trung điểm của $AB$`,
          tip: r`Cần thêm điều kiện $M$ nằm giữa $A$ và $B$; điểm ở ngoài đoạn $AB$ vẫn có thể có $MA = MB$.`,
        },
        {
          slug: 'nhan-doi-thay-chia-doi',
          label: 'Nhân đôi thay vì chia đôi',
          wrongExample: r`$MA = 2 \cdot 7 = 14$ cm`,
          tip: r`Trung điểm chia đoạn thẳng thành hai phần bằng nhau: $MA = 7 : 2 = 3{,}5$ cm.`,
        },
      ],
    },
    {
      slug: 'goc',
      title: 'Đọc tên góc, chỉ ra đỉnh, cạnh và đếm số góc',
      description: r`Đọc và viết tên góc với đỉnh ở giữa; chỉ ra đỉnh, cạnh; đếm số góc tạo bởi các tia chung gốc.`,
      examplePattern: r`Ba tia chung gốc $Ox$, $Oy$, $Oz$ tạo thành bao nhiêu góc? Viết tên các góc đó.`,
      errors: [
        {
          slug: 'dinh-khong-o-giua',
          label: 'Viết tên góc mà chữ chỉ đỉnh không đứng giữa',
          wrongExample: r`Góc có đỉnh $O$, hai cạnh $OA$, $OB$ được viết là $\widehat{OAB}$`,
          tip: r`Chữ chỉ đỉnh luôn ở giữa: $\widehat{AOB}$ hoặc $\widehat{BOA}$.`,
        },
        {
          slug: 'dem-sot-goc',
          label: 'Bỏ sót góc khi đếm',
          wrongExample: r`Ba tia chung gốc $Ox$, $Oy$, $Oz$ tạo thành $2$ góc`,
          tip: r`Ghép từng cặp tia: $\widehat{xOy}$, $\widehat{yOz}$, $\widehat{xOz}$, tất cả $3$ góc.`,
        },
      ],
    },
    {
      slug: 'so-do-goc',
      title: 'Đo góc và phân loại góc nhọn, vuông, tù, bẹt',
      description: r`Đọc số đo góc trên thước đo góc; phân loại góc nhọn, góc vuông, góc tù, góc bẹt; so sánh hai góc.`,
      examplePattern: r`Góc có số đo $120^\circ$ là góc gì? Góc bẹt có số đo bao nhiêu độ?`,
      errors: [
        {
          slug: 'doc-nham-vong-so',
          label: 'Đọc nhầm vòng số trên thước đo góc',
          wrongExample: r`Góc tù được đọc là $60^\circ$ thay vì $120^\circ$`,
          tip: r`Đọc trên vòng số bắt đầu từ $0$ ở cạnh đặt trùng; nhìn hình đoán góc nhọn hay tù trước khi đọc.`,
        },
        {
          slug: 'nham-goc-tu-goc-bet',
          label: 'Nhầm góc bẹt với góc tù',
          wrongExample: r`Góc $180^\circ$ là góc tù`,
          tip: r`Góc tù lớn hơn $90^\circ$ và nhỏ hơn $180^\circ$; góc bằng $180^\circ$ là góc bẹt, hai cạnh là hai tia đối nhau.`,
        },
      ],
    },
  ],
}
