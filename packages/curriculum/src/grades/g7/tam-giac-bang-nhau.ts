import type { TopicDef } from '../../types'

const r = String.raw

/** Tận dụng chủ đề “l7-tamgiac” của bản thử. Chưa dùng định lí Pythagore (học ở lớp 8). */
export const tamGiacBangNhau: TopicDef = {
  slug: 'tam-giac-bang-nhau',
  title: 'Tổng ba góc của tam giác và hai tam giác bằng nhau',
  skills: [
    {
      slug: 'tong-ba-goc',
      title: 'Tính góc dựa vào tổng ba góc của tam giác',
      description: r`Dùng tổng ba góc của tam giác bằng $180^\circ$; trong tam giác vuông, hai góc nhọn phụ nhau.`,
      examplePattern: r`Tam giác $ABC$ có $\widehat{A} = 70^\circ$, $\widehat{B} = 45^\circ$. Tính $\widehat{C}$.`,
      errors: [
        {
          slug: 'tong-ba-goc-360',
          label: 'Nhầm tổng ba góc của tam giác là 360°',
          wrongExample: r`$\widehat{C} = 360^\circ - 70^\circ - 45^\circ = 245^\circ$`,
          tip: r`Tổng ba góc tam giác là $180^\circ$ ($360^\circ$ là của tứ giác); một góc tam giác không thể vượt $180^\circ$.`,
        },
        {
          slug: 'quen-goc-vuong',
          label: 'Quên góc vuông khi tính góc nhọn của tam giác vuông',
          wrongExample: r`$\triangle ABC$ vuông tại $A$, $\widehat{B} = 35^\circ$ nên $\widehat{C} = 180^\circ - 35^\circ = 145^\circ$`,
          tip: r`Phải trừ cả góc $A$ bằng $90^\circ$: $\widehat{C} = 90^\circ - 35^\circ = 55^\circ$ (hai góc nhọn phụ nhau).`,
        },
      ],
    },
    {
      slug: 'ki-hieu-bang-nhau',
      title: 'Viết đúng kí hiệu hai tam giác bằng nhau theo đỉnh tương ứng',
      description: r`Viết $\triangle ABC = \triangle DEF$ với các đỉnh tương ứng đúng thứ tự; từ kí hiệu suy ra các cạnh, góc tương ứng.`,
      examplePattern: r`$\triangle ABC$ và $\triangle MNP$ có $AB = NP$, $BC = PM$, $CA = MN$. Viết kí hiệu hai tam giác bằng nhau.`,
      errors: [
        {
          slug: 'sai-thu-tu-dinh',
          label: 'Viết sai thứ tự đỉnh tương ứng',
          wrongExample: r`$\triangle ABC = \triangle MNP$`,
          tip: r`Ghép đỉnh theo cạnh bằng nhau: $A \leftrightarrow N$, $B \leftrightarrow P$, $C \leftrightarrow M$, nên viết $\triangle ABC = \triangle NPM$.`,
        },
        {
          slug: 'suy-sai-yeu-to-tuong-ung',
          label: 'Suy ra sai cạnh tương ứng từ kí hiệu',
          wrongExample: r`$\triangle ABC = \triangle DEF$ nên $AB = EF$`,
          tip: r`Cạnh tương ứng là hai chữ cái ở cùng vị trí: $AB$ (vị trí 1–2) ứng với $DE$.`,
        },
      ],
    },
    {
      slug: 'ccc',
      title: 'Chứng minh hai tam giác bằng nhau theo trường hợp c.c.c',
      description: r`Chỉ ra đủ ba cặp cạnh bằng nhau (kể cả cạnh chung) để kết luận hai tam giác bằng nhau theo trường hợp cạnh – cạnh – cạnh.`,
      examplePattern: r`Cho hai điểm $A$, $D$ nằm khác phía đối với $BC$, $AB = AC$, $DB = DC$. Chứng minh $\triangle ABD = \triangle ACD$.`,
      errors: [
        {
          slug: 'quen-canh-chung',
          label: 'Quên chỉ ra cạnh chung',
          wrongExample: r`$AB = AC$, $DB = DC$ nên $\triangle ABD = \triangle ACD$ (c.c.c)`,
          tip: r`Mới có hai cặp cạnh; cặp thứ ba là $AD$ chung, phải ghi rõ “$AD$ là cạnh chung”.`,
        },
        {
          slug: 'ccc-dung-goc',
          label: 'Dùng một cặp góc thay cho một cặp cạnh trong trường hợp c.c.c',
          wrongExample: r`$AB = DE$, $BC = EF$, $\widehat{A} = \widehat{D}$ nên $\triangle ABC = \triangle DEF$ (c.c.c)`,
          tip: r`c.c.c cần đủ ba cặp cạnh; có góc thì phải xét trường hợp khác và kiểm tra góc có xen giữa hai cạnh không.`,
        },
      ],
    },
    {
      slug: 'cgc',
      title: 'Chứng minh hai tam giác bằng nhau theo trường hợp c.g.c',
      description: r`Chỉ ra hai cặp cạnh và cặp góc xen giữa hai cạnh đó bằng nhau để kết luận theo trường hợp cạnh – góc – cạnh.`,
      examplePattern: r`Tam giác $ABC$ có $AB = AC$, tia phân giác của góc $A$ cắt $BC$ tại $D$. Chứng minh $\triangle ABD = \triangle ACD$.`,
      errors: [
        {
          slug: 'goc-khong-xen-giua',
          label: 'Dùng góc không xen giữa hai cạnh ở trường hợp c.g.c',
          wrongExample: r`$AB = DE$, $AC = DF$, $\widehat{B} = \widehat{E}$ nên $\triangle ABC = \triangle DEF$ (c.g.c)`,
          tip: r`Ở c.g.c, góc phải nằm giữa hai cạnh: tô màu $AB$, $AC$ rồi tìm góc bị kẹp giữa, đó là $\widehat{A}$.`,
        },
        {
          slug: 'thieu-yeu-to',
          label: 'Kết luận khi chưa chỉ ra đủ ba yếu tố',
          wrongExample: r`$AB = AC$, $\widehat{BAD} = \widehat{CAD}$ nên $\triangle ABD = \triangle ACD$`,
          tip: r`Liệt kê đủ ba yếu tố theo đúng một trường hợp rồi mới kết luận: còn thiếu “$AD$ là cạnh chung”.`,
        },
      ],
    },
    {
      slug: 'gcg',
      title: 'Chứng minh hai tam giác bằng nhau theo trường hợp g.c.g',
      description: r`Chỉ ra một cặp cạnh và hai cặp góc kề cạnh đó bằng nhau để kết luận theo trường hợp góc – cạnh – góc.`,
      examplePattern: r`$O$ là trung điểm của $AD$; qua $A$, $D$ kẻ $Ax \parallel Dy$; một đường thẳng qua $O$ cắt $Ax$, $Dy$ tại $B$, $C$. Chứng minh $\triangle AOB = \triangle DOC$.`,
      errors: [
        {
          slug: 'canh-khong-ke-hai-goc',
          label: 'Dùng cạnh không kề hai góc ở trường hợp g.c.g',
          wrongExample: r`$\widehat{B} = \widehat{E}$, $\widehat{C} = \widehat{F}$, $AB = DE$ nên $\triangle ABC = \triangle DEF$ (g.c.g)`,
          tip: r`Ở g.c.g, cạnh phải là cạnh chung của hai góc: hai góc $B$, $C$ thì cạnh phải là $BC$.`,
        },
        {
          slug: 'suy-tu-hinh-ve',
          label: 'Lấy góc bằng nhau từ hình vẽ mà không có lí do',
          wrongExample: r`Nhìn hình thấy $\widehat{BAO} = \widehat{CDO}$`,
          tip: r`Chỉ dùng điều đề cho hoặc đã chứng minh: ở đây $Ax \parallel Dy$ nên hai góc so le trong bằng nhau.`,
        },
      ],
    },
    {
      slug: 'tam-giac-vuong',
      title: 'Chứng minh hai tam giác vuông bằng nhau',
      description: r`Dùng các trường hợp của tam giác vuông: hai cạnh góc vuông; cạnh góc vuông và góc nhọn kề; cạnh huyền và góc nhọn; cạnh huyền và cạnh góc vuông.`,
      examplePattern: r`$\triangle ABC$ vuông tại $A$ và $\triangle DEF$ vuông tại $D$ có $BC = EF$, $AB = DE$. Hai tam giác có bằng nhau không? Vì sao?`,
      errors: [
        {
          slug: 'nham-canh-huyen',
          label: 'Nhầm cạnh huyền với cạnh góc vuông',
          wrongExample: r`$\triangle ABC$ vuông tại $A$ có cạnh huyền là $AB$`,
          tip: r`Cạnh huyền là cạnh đối diện góc vuông: vuông tại $A$ thì cạnh huyền là $BC$.`,
        },
        {
          slug: 'thieu-goc-vuong',
          label: 'Dùng trường hợp cạnh huyền – cạnh góc vuông cho tam giác không vuông',
          wrongExample: r`$AB = DE$, $BC = EF$ nên $\triangle ABC = \triangle DEF$ (cạnh huyền – cạnh góc vuông) dù đề không cho góc vuông`,
          tip: r`Trường hợp này chỉ dùng cho hai tam giác vuông; ghi rõ “vuông tại $A$, vuông tại $D$” trước.`,
        },
      ],
    },
    {
      slug: 'suy-ra-canh-goc',
      title: 'Chứng minh hai đoạn thẳng hoặc hai góc bằng nhau qua tam giác bằng nhau',
      description: r`Chọn cặp tam giác chứa hai đoạn (hai góc) cần chứng minh, chứng minh chúng bằng nhau rồi suy ra yếu tố tương ứng.`,
      examplePattern: r`Tam giác $ABC$ có $AB = AC$, $M$ là trung điểm của $BC$. Chứng minh $\widehat{B} = \widehat{C}$.`,
      errors: [
        {
          slug: 'chon-sai-cap-tam-giac',
          label: 'Chọn cặp tam giác không chứa yếu tố cần chứng minh',
          wrongExample: r`Cần chứng minh $\widehat{B} = \widehat{C}$ nhưng lại xét $\triangle ABM$ và $\triangle ABC$`,
          tip: r`Mỗi tam giác phải chứa một yếu tố cần chứng minh: $\widehat{B}$ thuộc $\triangle ABM$, $\widehat{C}$ thuộc $\triangle ACM$.`,
        },
        {
          slug: 'suy-ra-khong-tuong-ung',
          label: 'Suy ra hai yếu tố không tương ứng',
          wrongExample: r`$\triangle ABM = \triangle ACM$ nên $\widehat{B} = \widehat{AMC}$`,
          tip: r`Đối chiếu thứ tự đỉnh trong kí hiệu: $B \leftrightarrow C$, nên $\widehat{B}$ tương ứng với $\widehat{C}$.`,
        },
      ],
    },
    {
      slug: 'bo-sung-dieu-kien',
      title: 'Chọn thêm điều kiện để hai tam giác bằng nhau theo trường hợp cho trước',
      description: r`Với hai yếu tố bằng nhau đã biết, chọn yếu tố thứ ba còn thiếu theo đúng trường hợp đề yêu cầu.`,
      examplePattern: r`$\triangle ABC$ và $\triangle DEF$ có $AB = DE$, $AC = DF$. Cần thêm điều kiện gì để $\triangle ABC = \triangle DEF$ theo trường hợp c.g.c?`,
      errors: [
        {
          slug: 'chon-goc-khong-xen-giua',
          label: 'Bổ sung góc không xen giữa hai cạnh đã cho',
          wrongExample: r`Cần thêm $\widehat{B} = \widehat{E}$`,
          tip: r`Góc xen giữa $AB$ và $AC$ là $\widehat{A}$, tương ứng $\widehat{D}$: cần thêm $\widehat{A} = \widehat{D}$.`,
        },
        {
          slug: 'chon-sai-truong-hop',
          label: 'Bổ sung điều kiện của trường hợp khác với yêu cầu',
          wrongExample: r`Cần thêm $BC = EF$ (trong khi đề yêu cầu trường hợp c.g.c)`,
          tip: r`Đọc kĩ đề chỉ định trường hợp nào; $BC = EF$ là điều kiện của trường hợp c.c.c.`,
        },
      ],
    },
  ],
}
